param(
  [int]$Port = 8090,
  [switch]$OpenBrowser
)

$Root = $PSScriptRoot
$Prefix = "http://localhost:$Port/"

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Servidor multi-thread rodando em $Prefix"
Write-Host "Pasta servida: $Root"
Write-Host "Pressione Ctrl+C para encerrar."

if ($OpenBrowser) {
  Start-Process $Prefix
}

$Pool = [RunspaceFactory]::CreateRunspacePool(1, 24)
$Pool.Open()

$HandlerScript = {
  param($Context, $Root)

  $MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".jpeg" = "image/jpeg"
    ".jpg"  = "image/jpeg"
    ".png"  = "image/png"
    ".svg"  = "image/svg+xml"
    ".webp" = "image/webp"
    ".mp4"  = "video/mp4"
    ".woff2"= "font/woff2"
  }

  $Request = $Context.Request
  $Response = $Context.Response

  try {
    $RelPath = [Uri]::UnescapeDataString($Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($RelPath)) {
      $RelPath = "index.html"
    }

    $SafePath = $RelPath -replace '/', '\'
    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $SafePath))

    if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $Response.StatusCode = 403
      return
    }

    if (Test-Path $FullPath -PathType Leaf) {
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      $Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $Response.Headers.Add("Accept-Ranges", "bytes")

      if ($Ext -eq ".mp4" -or $Ext -eq ".jpeg" -or $Ext -eq ".jpg" -or $Ext -eq ".woff2") {
        $Response.Headers.Add("Cache-Control", "public, max-age=3600")
      } else {
        $Response.Headers.Add("Cache-Control", "no-store")
      }

      $FileInfo = Get-Item $FullPath
      $TotalLength = [long]$FileInfo.Length
      $RangeHeader = $Request.Headers["Range"]

      if ($RangeHeader -and $RangeHeader -match "bytes=(\d*)-(\d*)") {
        $Start = if ($Matches[1]) { [long]$Matches[1] } else { 0 }
        $End = if ($Matches[2]) { [long]$Matches[2] } else { $TotalLength - 1 }
        if ($End -ge $TotalLength) { $End = $TotalLength - 1 }

        if ($Start -gt $End -or $Start -ge $TotalLength) {
          $Response.StatusCode = 416
          $Response.Headers.Add("Content-Range", "bytes */$TotalLength")
        } else {
          $ChunkLength = $End - $Start + 1
          $Response.StatusCode = 206
          $Response.Headers.Add("Content-Range", "bytes $Start-$End/$TotalLength")
          $Response.ContentLength64 = $ChunkLength

          $Stream = [System.IO.File]::Open($FullPath, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::Read)
          try {
            $Stream.Seek($Start, [System.IO.SeekOrigin]::Begin) | Out-Null
            $Buffer = New-Object byte[] 131072
            $Remaining = $ChunkLength
            while ($Remaining -gt 0) {
              $ToRead = [Math]::Min($Buffer.Length, $Remaining)
              $Read = $Stream.Read($Buffer, 0, $ToRead)
              if ($Read -le 0) { break }
              $Response.OutputStream.Write($Buffer, 0, $Read)
              $Remaining -= $Read
            }
          } finally {
            $Stream.Dispose()
          }
        }
      } else {
        $Response.StatusCode = 200
        $Response.ContentLength64 = $TotalLength
        $Stream = [System.IO.File]::Open($FullPath, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::Read)
        try {
          $Stream.CopyTo($Response.OutputStream)
        } finally {
          $Stream.Dispose()
        }
      }
    } else {
      $Response.StatusCode = 404
      $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $Response.OutputStream.Write($Msg, 0, $Msg.Length)
    }
  } catch {
    # Ignora abort de stream pelo navegador durante scrubbing/troca de pagina
  } finally {
    try { $Response.Close() } catch {}
  }
}

$ActiveJobs = New-Object System.Collections.Generic.List[object]

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Ps = [PowerShell]::Create()
    $Ps.RunspacePool = $Pool
    [void]$Ps.AddScript($HandlerScript).AddArgument($Context).AddArgument($Root)
    $Handle = $Ps.BeginInvoke()
    $ActiveJobs.Add(@{ Ps = $Ps; Handle = $Handle })

    for ($i = $ActiveJobs.Count - 1; $i -ge 0; $i--) {
      if ($ActiveJobs[$i].Handle.IsCompleted) {
        try { $ActiveJobs[$i].Ps.EndInvoke($ActiveJobs[$i].Handle) } catch {}
        $ActiveJobs[$i].Ps.Dispose()
        $ActiveJobs.RemoveAt($i)
      }
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
  $Pool.Close()
  $Pool.Dispose()
}

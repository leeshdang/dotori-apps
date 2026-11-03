$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = 'C:\Program Files\Git\mingw64\bin\git-credential-manager.exe'
$psi.Arguments = 'get'
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$proc = [System.Diagnostics.Process]::Start($psi)
$proc.StandardInput.WriteLine('protocol=https')
$proc.StandardInput.WriteLine('host=github.com')
$proc.StandardInput.WriteLine('')
$proc.StandardInput.Close()
$stdout = $proc.StandardOutput.ReadToEnd()
$proc.WaitForExit()

if ($stdout -match 'password=([^\r\n]+)') {
    $token = $matches[1].Trim()
    $res = curl.exe -s -H "Authorization: token $token" "https://api.github.com/user/repos?per_page=100"
    $repos = $res | ConvertFrom-Json
    foreach ($r in $repos) {
        Write-Host "$($r.name) -> $($r.html_url) (default: $($r.default_branch))"
    }
}

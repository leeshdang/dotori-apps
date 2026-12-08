$projects = @("DMP", "DJL", "DSR", "DVE", "DCB", "DFE", "D4kD", "DZP")
foreach ($proj in $projects) {
    $path = "D:\dotoritools\$proj\package.json"
    if (Test-Path $path) {
        $c = Get-Content $path -Raw | ConvertFrom-Json
        if ($c.build -and $c.build.nsis) {
            $n = $c.build.nsis
            [PSCustomObject]@{
                Project = $proj
                oneClick = $n.oneClick
                perMachine = $n.perMachine
                multiLanguageInstaller = $n.multiLanguageInstaller
                displayLanguageSelector = $n.displayLanguageSelector
                include = $n.include
            }
        }
    }
}

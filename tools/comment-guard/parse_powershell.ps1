param([Parameter(Mandatory = $true)][string]$SourcePath)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$scriptText = [System.IO.File]::ReadAllText($SourcePath)
$gitLineStarts = New-Object 'System.Collections.Generic.List[int]'
[void]$gitLineStarts.Add(0)
for ($index = 0; $index -lt $scriptText.Length; $index++) {
    if ([int]$scriptText[$index] -eq 10) {
        [void]$gitLineStarts.Add($index + 1)
    }
}
$tokens = $null
$parseErrors = $null
$null = [System.Management.Automation.Language.Parser]::ParseFile($SourcePath, [ref]$tokens, [ref]$parseErrors)
function Get-GitLineNumber([int]$Offset) {
    $low = 0
    $high = $gitLineStarts.Count
    while ($low -lt $high) {
        $middle = [int][Math]::Floor(($low + $high) / 2)
        if ($gitLineStarts[$middle] -le $Offset) {
            $low = $middle + 1
        }
        else {
            $high = $middle
        }
    }
    $low
}
function Get-CommentTokens($InputTokens) {
    foreach ($token in $InputTokens) {
        if ($token.Kind -eq 'Comment') {
            @{
                line = Get-GitLineNumber $token.Extent.StartOffset
                column = $token.Extent.StartColumnNumber
                offset = $token.Extent.StartOffset
                endLine = Get-GitLineNumber ([Math]::Max($token.Extent.StartOffset, $token.Extent.EndOffset - 1))
                text = $token.Text
            }
        }
        if ($token -is [System.Management.Automation.Language.StringExpandableToken]) {
            Get-CommentTokens $token.NestedTokens
        }
    }
}
$comments = @(Get-CommentTokens $tokens)
$errors = @($parseErrors | ForEach-Object { $_.Message })
@{ comments = $comments; errors = $errors } | ConvertTo-Json -Depth 5 -Compress

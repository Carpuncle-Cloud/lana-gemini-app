#Requires -Version 7.0
# Vergleicht lokale Variablennamen mit dem Worker-Stand 9a9a2498 vom 29.11.2026.
# Rein lesend. Gibt ausschließlich bekannte Namen, Anzahlen und Prüfergebnisse aus.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$wurzel = [IO.DirectoryInfo]::new('C:\Carpuncle Cloud\Lana KI\env')
$bindung = [ordered]@{
    AZURE_FOUNDRY_RESOURCE_ENDPOINT = 'Router / Azure Foundry'
    DEEPSEEK_BASE_URL               = 'Router / DeepSeek'
    FIREWORKS_BASE_URL              = 'Router / Fireworks'
    GROQ_API_BASE_URL               = 'Router / Groq'
    HUGGINGFACE_BASE_URL            = 'Router / Hugging Face'
    NVIDIA_BASE_URL                 = 'Router / NVIDIA'
    OPENROUTER_API_BASE_URL         = 'Router / OpenRouter'
    XAI_BASE_URL                    = 'Router / xAI'
    GCP_PROJECT_ID                  = 'Router und Chat / Google-Projekt'
    VERTEX_MODEL                    = 'Router / Vertex-Modell'
    AI_GATEWAY_PATH_PREFIX          = 'Gateway / Pfadpräfix'
    ACCESS_AUD                      = 'Chat / Access-Anwendung'
    SYSTEM_STATUS                   = 'Chat / angezeigte Integrationen'
}

$namen = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
$bekannt = [Collections.Generic.HashSet[string]]::new([string[]]$bindung.Keys, [StringComparer]::Ordinal)
$ordner = [Collections.Generic.Stack[IO.DirectoryInfo]]::new()
$inaktiv = '(?i)(?:^|[._\s-])(?:bak|backup[s]?|sicherung(?:en)?|old|alt|archiv(?:e|es)?|quarantine|quarantaene|quarantäne|example[s]?|sample[s]?|template[s]?|vorlage[n]?|dist)(?:$|[._\s-])'
$deklaration = [regex]'^[ \t]*(?:export[ \t]+)?(?<name>[A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*'
$schluss = @{
    '"' = [regex]'^(?:[^"\\]|\\.)*"'
    "'" = [regex]"^(?:[^'\\]|\\.)*'"
    ([string][char]96) = [regex]('^(?:[^' + [char]96 + '\\]|\\.)*' + [char]96)
}
$link = [IO.FileAttributes]::ReparsePoint
$dateien = 0
$luecken = 0
try {
    if (-not $wurzel.Exists) { throw 'Pfad fehlt' }
    for ($pfad = $wurzel; $null -ne $pfad; $pfad = $pfad.Parent) {
        if ($pfad.Attributes -band $link) { throw 'Umgeleiteter Pfad' }
    }
    $ordner.Push($wurzel)
} catch {
    Write-Output 'NICHT AUSGEFÜHRT | Zentraler ENV-Ordner fehlt, ist gesperrt oder wird umgeleitet.'
    exit 2
}

while ($ordner.Count -gt 0) {
    try { $eintraege = $ordner.Pop().GetFileSystemInfos() }
    catch { $luecken++; continue }
    foreach ($eintrag in $eintraege) {
        if (($eintrag.Attributes -band $link) -or $eintrag.Name -match $inaktiv) { continue }
        if ($eintrag -is [IO.DirectoryInfo]) { $ordner.Push($eintrag); continue }
        if ($eintrag.Name -notmatch '(?i)(?:\.env$|^\.env\.[A-Za-z0-9._-]+$)') { continue }
        $leser = $null
        $offen = $null
        try {
            $leser = [IO.File]::OpenText($eintrag.FullName)
            while ($null -ne ($zeile = $leser.ReadLine())) {
                if ($null -ne $offen) {
                    if ($schluss[$offen].IsMatch($zeile)) { $offen = $null }
                    continue
                }
                $treffer = $deklaration.Match($zeile)
                if (-not $treffer.Success) { continue }
                [void]$namen.Add($treffer.Groups['name'].Value)
                if ($treffer.Length -eq $zeile.Length) { continue }
                $zeichen = [string]$zeile[$treffer.Length]
                if ($schluss.ContainsKey($zeichen) -and -not $schluss[$zeichen].IsMatch($zeile.Substring($treffer.Length + 1))) {
                    $offen = $zeichen
                }
            }
            if ($null -ne $offen) { $luecken++ }
            $dateien++
        } catch { $luecken++ }
        finally { if ($null -ne $leser) { $leser.Dispose() } }
    }
}

Write-Output "Vollständig gelesene ENV-Dateien: $dateien | Leselücken oder offene Anführungszeichen: $luecken"
$vollstaendig = ($dateien -gt 0 -and $luecken -eq 0)
foreach ($name in $bindung.Keys) {
    $status = if ($namen.Contains($name)) { 'deklariert' } elseif ($vollstaendig) { 'Name nicht gefunden' } else { 'offen' }
    Write-Output ('{0,-31} {1,-37} {2}' -f $name, $bindung[$name], $status)
}
$weitere = @($namen | Where-Object { -not $bekannt.Contains($_) -and $_ -match '(?i)(?:^|_)(?:URL|URI|ENDPOINTS?|HOST|API_BASE)(?:_|$)' }).Count
Write-Output "Weitere eindeutige Namen mit Endpunktbezug im lokalen Bestand: $weitere"
Write-Output 'Geprüft wurde die Deklaration. Werte, Worker-Bindings, Anmeldung und Erreichbarkeit erfordern jeweils eigene Prüfungen.'
if (-not $vollstaendig) { exit 2 }
exit 0

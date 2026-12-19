$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    foreach ($name in @('vesper','linn')) {
        & .\tools\blender\blender.exe --background --factory-startup --python-exit-code 1 --python "blender/build_$name.py"
        if ($LASTEXITCODE) { throw "Blender export failed for $name" }
    }
} finally { Pop-Location }
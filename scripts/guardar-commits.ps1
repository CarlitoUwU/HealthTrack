#fuente:chatgpt
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
& git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { throw 'Hay cambios preparados en Git. Revísalos antes de continuar.' }
& npm run typecheck
if ($LASTEXITCODE -ne 0) { throw 'Falló TypeScript.' }
& node --test tests/appointment-rules.test.mjs tests/task-queue.test.mjs
if ($LASTEXITCODE -ne 0) { throw 'Fallaron las pruebas.' }
function Save-Changes([string]$AuthorName, [string]$AuthorEmail, [string]$Message, [string[]]$Paths) {
  & git add -- $Paths
  if ($LASTEXITCODE -ne 0) { throw 'Git no pudo preparar los archivos.' }
  & git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) { return }
  if ($LASTEXITCODE -ne 1) { throw 'No se pudo consultar el índice de Git.' }
  & git -c "user.name=$AuthorName" -c "user.email=$AuthorEmail" commit -m $Message
  if ($LASTEXITCODE -ne 0) { throw 'Git no pudo crear el commit.' }
}
Save-Changes 'Jorge Condorios' 'jcondorios@unsa.edu.pe' 'feat: validar calendario y agregar reglas de busqueda y resumen' @('src/features/appointments/appointment.rules.ts','src/features/appointments/appointment.schema.ts','tests/appointment-rules.test.mjs')
Save-Changes 'Geraldine Umasi' 'gumasi@unsa.edu.pe' 'fix: conservar cambios simultaneos y recuperar el guardado tras errores' @('src/services/storage/task-queue.ts','src/features/appointments/appointment.store.ts','tests/task-queue.test.mjs')
Save-Changes 'Jorge Condorios' 'jcondorios@unsa.edu.pe' 'feat: ampliar filtros y proteger acciones y formularios' @('src/components/ui.tsx','src/app/appointments/index.tsx','src/app/appointments/new.tsx','src/app/appointments/[id].tsx')
Save-Changes 'Geraldine Umasi' 'gumasi@unsa.edu.pe' 'feat: mostrar indicadores por semana y mes' @('src/app/index.tsx','scripts/guardar-commits.ps1')
& git log -4 --format='%h %an <%ae> %s'

@echo off
rem Installe la methode de travail et les 3 skills pour TOUS les projets Claude Code de ce PC.
rem Usage : installer.cmd [branche]     (branche par defaut : main)
setlocal
set "BRANCHE=main"
if not "%~1"=="" set "BRANCHE=%~1"
set "SRC=https://raw.githubusercontent.com/takamw12-cell/debatia-backend/%BRANCHE%/.claude"
set "DST=%USERPROFILE%\.claude"

mkdir "%DST%\rules" 2>nul
mkdir "%DST%\skills\verify" 2>nul
mkdir "%DST%\skills\routine-hebdo" 2>nul
mkdir "%DST%\skills\init-principes" 2>nul

curl -fsSL -o "%DST%\rules\methode-de-travail.md" "%SRC%/rules/methode-de-travail.md" || (echo ECHEC : methode-de-travail.md & exit /b 1)
curl -fsSL -o "%DST%\skills\verify\SKILL.md" "%SRC%/skills/verify/SKILL.md" || (echo ECHEC : skill verify & exit /b 1)
curl -fsSL -o "%DST%\skills\routine-hebdo\SKILL.md" "%SRC%/skills/routine-hebdo/SKILL.md" || (echo ECHEC : skill routine-hebdo & exit /b 1)
curl -fsSL -o "%DST%\skills\init-principes\SKILL.md" "%SRC%/skills/init-principes/SKILL.md" || (echo ECHEC : skill init-principes & exit /b 1)

echo.
echo Installe dans %DST% :
echo   rules\methode-de-travail.md
echo   skills\verify, skills\routine-hebdo, skills\init-principes
echo Relance Claude Code pour les charger.
endlocal

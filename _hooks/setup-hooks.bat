@echo off
rem Ilanit learns the site pages after every commit (_hooks/post-commit). One-time setup per computer.
cd /d "%~dp0.."
git config core.hooksPath _hooks
echo Done: site commits now update Ilanit.
pause

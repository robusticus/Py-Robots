@echo off
rem Build and open a standalone tournament with the trusted local bots.
cd /d "%~dp0.."
node offline/build.cjs --open
if errorlevel 1 pause

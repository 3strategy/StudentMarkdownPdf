@echo off
node "%~dp0export.mjs" %*
exit /b %errorlevel%

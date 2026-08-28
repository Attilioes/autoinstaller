@echo off
setlocal enabledelayedexpansion

set ERRORLEVEL=-1978335189
if !ERRORLEVEL! EQU 0 (
  echo 0
) else if !ERRORLEVEL! EQU -1978335189 (
  echo match
) else (
  echo fail
)

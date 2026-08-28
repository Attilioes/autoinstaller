@echo off
setlocal enabledelayedexpansion
set "PKG_OK=0"
set "PKG_ERR=-1978335189"
if "!PKG_ERR!"=="0" set "PKG_OK=1"
if "!PKG_ERR!"=="-1978335189" set "PKG_OK=1"

if "!PKG_OK!"=="1" (
  echo Success
) else (
  echo Fail
)

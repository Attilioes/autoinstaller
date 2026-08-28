import fs from 'fs';

const getErrorCheck = (name) => {
  return `if !ERRORLEVEL! EQU 0 (\r\n  set /A SUCCESS_COUNT+=1\r\n) else if !ERRORLEVEL! EQU 3010 (\r\n  set /A SUCCESS_COUNT+=1\r\n) else (\r\n  set /A FAIL_COUNT+=1\r\n  echo - ${name} >> "%TEMP_FAIL_FILE%"\r\n)\r\n\r\n`;
};

console.log(getErrorCheck("NAPS2"));

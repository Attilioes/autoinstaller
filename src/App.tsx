import React, { useState, useMemo, useRef } from 'react';
import { Download, Copy, Check, Terminal, Plus, Trash2, Box, FileArchive, UploadCloud, Loader2 } from 'lucide-react';
import JSZip from 'jszip';
import { categories, softwareList } from './data';
import { Software } from './types';

interface LocalInstaller {
  file: File;
  name: string;
  args: string;
}

export default function App() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [customPackages, setCustomPackages] = useState<string[]>([]);
  const [newCustomPackage, setNewCustomPackage] = useState('');
  
  const [localInstallers, setLocalInstallers] = useState<LocalInstaller[]>([]);
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [copied, setCopied] = useState(false);

  const [isDragging, setIsDragging] = useState(false);

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const addCustomPackage = (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = newCustomPackage.trim();
    if (pkg && !customPackages.includes(pkg)) {
      setCustomPackages([...customPackages, pkg]);
      setNewCustomPackage('');
    }
  };

  const removeCustomPackage = (pkg: string) => {
    setCustomPackages(customPackages.filter(p => p !== pkg));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const processFiles = (fileList: FileList) => {
    const files = Array.from(fileList) as File[];
    const validFiles = files.filter(f => f.name.toLowerCase().endsWith('.exe') || f.name.toLowerCase().endsWith('.msi'));
    
    const newInstallers: LocalInstaller[] = validFiles.map(file => ({
      file,
      name: file.name,
      args: file.name.toLowerCase().endsWith('.msi') ? '/qn /norestart' : '/S'
    }));
    
    setLocalInstallers(prev => {
      const filtered = newInstallers.filter(ni => !prev.some(p => p.name === ni.name));
      return [...prev, ...filtered];
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateLocalArgs = (name: string, newArgs: string) => {
    setLocalInstallers(prev => prev.map(inst => inst.name === name ? { ...inst, args: newArgs } : inst));
  };

  const removeLocalInstaller = (name: string) => {
    setLocalInstallers(localInstallers.filter(l => l.name !== name));
  };

  const selectedSoftware = useMemo(() => {
    return softwareList.filter(s => selectedIds.has(s.id));
  }, [selectedIds]);

  const scriptsContent = useMemo(() => {
    const getErrorCheck = (name: string) => {
      let script = `set "PKG_OK=0"\r\n`;
      script += `set "PKG_ERR=!ERRORLEVEL!"\r\n`;
      script += `if "!PKG_ERR!"=="0" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_ERR!"=="3010" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_ERR!"=="-1978335189" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_ERR!"=="2316632107" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_ERR!"=="-1978335215" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_ERR!"=="2316632081" set "PKG_OK=1"\r\n`;
      script += `if "!PKG_OK!"=="1" (\r\n`;
      script += `  set /A SUCCESS_COUNT+=1\r\n`;
      script += `) else (\r\n`;
      script += `  set /A FAIL_COUNT+=1\r\n`;
      script += `  echo - ${name} [Codice Errore: !PKG_ERR!] >> "%TEMP_FAIL_FILE%"\r\n`;
      script += `)\r\n\r\n`;
      return script;
    };

    const adminApps = selectedSoftware.filter(s => !s.isUserScope);
    const userApps = selectedSoftware.filter(s => s.isUserScope);

    const adminTotal = adminApps.length + customPackages.length + localInstallers.length;
    let adminCurrent = 1;

    let adminScript = `@echo off\r\n`;
    adminScript += `setlocal enabledelayedexpansion\r\n\r\n`;
    
    adminScript += `where winget >nul 2>nul\r\n`;
    adminScript += `if %ERRORLEVEL% neq 0 (\r\n`;
    adminScript += `  echo ERRORE CRITICO: Il comando 'winget' non e' stato trovato.\r\n`;
    adminScript += `  echo Il sistema non dispone del gestore pacchetti di Windows.\r\n`;
    adminScript += `  echo Per installarlo, apri il Microsoft Store e cerca/aggiorna\r\n`;
    adminScript += `  echo l'app "Programma di installazione app" ^(App Installer^).\r\n`;
    adminScript += `  echo.\r\n`;
    adminScript += `  pause\r\n`;
    adminScript += `  exit /b\r\n`;
    adminScript += `)\r\n\r\n`;

    adminScript += `set SUCCESS_COUNT=0\r\n`;
    adminScript += `set FAIL_COUNT=0\r\n`;
    adminScript += `set TEMP_FAIL_FILE=%TEMP%\\autoinstaller_fails_admin.txt\r\n`;
    adminScript += `if exist "%TEMP_FAIL_FILE%" del "%TEMP_FAIL_FILE%"\r\n\r\n`;
    adminScript += `echo ==========================================\r\n`;
    adminScript += `echo AutoInstaller - App di Sistema (Amministratore)\r\n`;
    adminScript += `echo ==========================================\r\n\r\n`;

    adminApps.forEach((software) => {
      if (adminCurrent > 1) adminScript += `echo __________________________________________________\r\n\r\n`;
      adminScript += `echo [${adminCurrent}/${adminTotal}] Installazione in corso: ${software.name}\r\n`;
      
      if (software.id === 'cdburnerxp') {
        adminScript += `echo Controllo presenza lettore CD/DVD...\r\n`;
        adminScript += `powershell -NoProfile -Command "if (@(Get-CimInstance Win32_CDROMDrive).Count -gt 0) { exit 1 } else { exit 0 }"\r\n`;
        adminScript += `if !ERRORLEVEL! EQU 1 goto :Install_CDBurnerXP\r\n`;
        adminScript += `echo Nessun lettore CD/DVD rilevato. Installazione annullata.\r\n`;
        adminScript += `set /A SUCCESS_COUNT+=1\r\n`;
        adminScript += `goto :End_CDBurnerXP\r\n`;
        adminScript += `:Install_CDBurnerXP\r\n`;
        adminScript += `echo Lettore CD/DVD rilevato. Procedo con l'installazione.\r\n`;
        adminScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        adminScript += getErrorCheck(software.name);
        adminScript += `:End_CDBurnerXP\r\n`;
      } else if (software.id === 'ccleaner') {
        adminScript += `if exist "%ProgramFiles%\\CCleaner\\CCleaner.exe" (\r\n`;
        adminScript += `  echo CCleaner Slim e' gia' installato. Salto per evitare loop.\r\n`;
        adminScript += `  set /A SUCCESS_COUNT+=1\r\n`;
        adminScript += `  goto :End_CCleaner\r\n`;
        adminScript += `)\r\n`;
        adminScript += `if exist "%ProgramFiles(x86)%\\CCleaner\\CCleaner.exe" (\r\n`;
        adminScript += `  echo CCleaner Slim e' gia' installato. Salto per evitare loop.\r\n`;
        adminScript += `  set /A SUCCESS_COUNT+=1\r\n`;
        adminScript += `  goto :End_CCleaner\r\n`;
        adminScript += `)\r\n`;
        adminScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        adminScript += getErrorCheck(software.name);
        adminScript += `:End_CCleaner\r\n`;
      } else if (software.id === 'naps2') {
        adminScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--installer-type exe --exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        adminScript += getErrorCheck(software.name);
      } else {
        adminScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        adminScript += getErrorCheck(software.name);
      }
      
      if (software.id === 'naps2') {
        adminScript += `echo Creazione del collegamento sul desktop per NAPS2...\r\n`;
        adminScript += `powershell -Command "$d=[Environment]::GetFolderPath('CommonDesktopDirectory'); if(!$d){$d=[Environment]::GetFolderPath('Desktop')}; $p1=[Environment]::GetFolderPath('CommonPrograms'); $p2=[Environment]::GetFolderPath('Programs'); for($i=0;$i -lt 15;$i++){ $lnk=$null; if($p1 -and (Test-Path $p1)){ $lnk=Get-ChildItem -Path $p1 -Filter 'NAPS2.lnk' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 }; if(!$lnk -and $p2 -and (Test-Path $p2)){ $lnk=Get-ChildItem -Path $p2 -Filter 'NAPS2.lnk' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 }; if($lnk){ Copy-Item -Path $lnk.FullName -Destination $d -Force; Write-Host 'NAPS2: Collegamento copiato dal Menu Start.'; exit 0 }; $exe=$null; $dirs=@($env:ProgramFiles, \${env:ProgramFiles(x86)}, $env:LocalAppData, $env:ProgramW6432); foreach($dir in $dirs){ if($dir -and (Test-Path ($dir + '\\NAPS2'))){ $exe=Get-ChildItem -Path ($dir + '\\NAPS2') -Filter 'NAPS2.exe' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1; if($exe){break} } }; if($exe){ $w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut($d + '\\NAPS2.lnk'); $s.TargetPath=$exe.FullName; $s.Save(); Write-Host 'NAPS2: Collegamento creato.'; exit 0 }; Start-Sleep -Seconds 2 }; Write-Host 'NAPS2: Eseguibile non trovato. Creare il collegamento manualmente.'"\r\n`;
      }
      
      adminScript += `\r\n`;
      adminCurrent++;
    });

    customPackages.forEach((pkg) => {
      if (adminCurrent > 1) adminScript += `echo __________________________________________________\r\n\r\n`;
      adminScript += `echo [${adminCurrent}/${adminTotal}] Installazione in corso: ${pkg}\r\n`;
      adminScript += `winget install --id ${pkg} --source winget --exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
      adminScript += getErrorCheck(pkg);
      adminCurrent++;
    });

    localInstallers.forEach((installer) => {
      if (adminCurrent > 1) adminScript += `echo __________________________________________________\r\n\r\n`;
      adminScript += `echo [${adminCurrent}/${adminTotal}] Installazione offline in corso: ${installer.name}\r\n`;
      if (installer.name.toLowerCase().endsWith('.msi')) {
        adminScript += `msiexec.exe /i "%~dp0${installer.name}" ${installer.args || '/qn /norestart'}\r\n`;
      } else {
        adminScript += `start /wait "" "%~dp0${installer.name}" ${installer.args}\r\n`;
      }
      adminScript += getErrorCheck(installer.name);
      adminCurrent++;
    });

    if (adminTotal === 0) {
      adminScript += `echo Nessun programma di sistema selezionato.\r\n\r\n`;
    }

    adminScript += `echo ==========================================\r\n`;
    adminScript += `echo Installazioni Amministratore completate!\r\n`;
    adminScript += `echo.\r\n`;
    adminScript += `echo Riepilogo: !SUCCESS_COUNT! installati con successo su ${adminTotal}.\r\n`;
    adminScript += `if !FAIL_COUNT! GTR 0 (\r\n`;
    adminScript += `  echo.\r\n`;
    adminScript += `  echo ATTENZIONE: I seguenti !FAIL_COUNT! programmi hanno dato errore:\r\n`;
    adminScript += `  type "%TEMP_FAIL_FILE%"\r\n`;
    adminScript += `  del "%TEMP_FAIL_FILE%"\r\n`;
    adminScript += `)\r\n`;
    adminScript += `echo.\r\n`;
    adminScript += `echo NOTA: Se vedi "codice di uscita 3010", significa che\r\n`;
    adminScript += `echo l'installazione e' riuscita ma richiede un riavvio.\r\n`;
    adminScript += `echo Ricordati di riavviare il PC alla fine!\r\n`;
    adminScript += `echo ==========================================\r\n`;
    adminScript += `pause\r\n`;

    const userTotal = userApps.length;
    let userCurrent = 1;

    let userScript = `@echo off\r\n`;
    userScript += `setlocal enabledelayedexpansion\r\n\r\n`;

    userScript += `where winget >nul 2>nul\r\n`;
    userScript += `if %ERRORLEVEL% neq 0 (\r\n`;
    userScript += `  echo ERRORE CRITICO: Il comando 'winget' non e' stato trovato.\r\n`;
    userScript += `  echo Il sistema non dispone del gestore pacchetti di Windows.\r\n`;
    userScript += `  echo Per installarlo, apri il Microsoft Store e cerca/aggiorna\r\n`;
    userScript += `  echo l'app "Programma di installazione app" ^(App Installer^).\r\n`;
    userScript += `  echo.\r\n`;
    userScript += `  pause\r\n`;
    userScript += `  exit /b\r\n`;
    userScript += `)\r\n\r\n`;

    userScript += `set SUCCESS_COUNT=0\r\n`;
    userScript += `set FAIL_COUNT=0\r\n`;
    userScript += `set TEMP_FAIL_FILE=%TEMP%\\autoinstaller_fails_user.txt\r\n`;
    userScript += `if exist "%TEMP_FAIL_FILE%" del "%TEMP_FAIL_FILE%"\r\n\r\n`;
    userScript += `echo ==========================================\r\n`;
    userScript += `echo AutoInstaller - App Utente (Esegui Normalmente)\r\n`;
    userScript += `echo ==========================================\r\n\r\n`;

    userApps.forEach((software) => {
      if (userCurrent > 1) userScript += `echo __________________________________________________\r\n\r\n`;
      userScript += `echo [${userCurrent}/${userTotal}] Installazione in corso: ${software.name}\r\n`;
      
      if (software.id === 'ccleaner') {
        userScript += `if exist "%ProgramFiles%\\CCleaner\\CCleaner.exe" (\r\n`;
        userScript += `  echo CCleaner Slim e' gia' installato. Salto per evitare loop.\r\n`;
        userScript += `  set /A SUCCESS_COUNT+=1\r\n`;
        userScript += `  goto :End_CCleaner_User\r\n`;
        userScript += `)\r\n`;
        userScript += `if exist "%ProgramFiles(x86)%\\CCleaner\\CCleaner.exe" (\r\n`;
        userScript += `  echo CCleaner Slim e' gia' installato. Salto per evitare loop.\r\n`;
        userScript += `  set /A SUCCESS_COUNT+=1\r\n`;
        userScript += `  goto :End_CCleaner_User\r\n`;
        userScript += `)\r\n`;
        userScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        userScript += getErrorCheck(software.name);
        userScript += `:End_CCleaner_User\r\n`;
      } else {
        userScript += `winget install --id ${software.wingetId} ${software.isStoreApp ? '' : '--source winget '}--exact --silent --accept-package-agreements --accept-source-agreements\r\n`;
        userScript += getErrorCheck(software.name);
      }
      
      userCurrent++;
    });

    if (userTotal === 0) {
      userScript += `echo Nessun programma utente selezionato.\r\n\r\n`;
    } else {
      userScript += `echo __________________________________________________\r\n\r\n`;
    }

    userScript += `echo ==========================================\r\n`;
    userScript += `echo Installazioni Utente completate!\r\n`;
    userScript += `echo.\r\n`;
    userScript += `echo Riepilogo: !SUCCESS_COUNT! installati con successo su ${userTotal}.\r\n`;
    userScript += `if !FAIL_COUNT! GTR 0 (\r\n`;
    userScript += `  echo.\r\n`;
    userScript += `  echo ATTENZIONE: I seguenti !FAIL_COUNT! programmi hanno dato errore:\r\n`;
    userScript += `  type "%TEMP_FAIL_FILE%"\r\n`;
    userScript += `  del "%TEMP_FAIL_FILE%"\r\n`;
    userScript += `)\r\n`;
    userScript += `echo.\r\n`;
    userScript += `echo NOTA: Se vedi "codice di uscita 3010", significa che\r\n`;
    userScript += `echo l'installazione e' riuscita ma richiede un riavvio.\r\n`;
    userScript += `echo ==========================================\r\n`;
    userScript += `pause\r\n`;

    return { 
      adminScript, 
      userScript, 
      hasUserApps: userTotal > 0, 
      hasAdminApps: adminTotal > 0 
    };
  }, [selectedSoftware, customPackages, localInstallers]);

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptsContent.hasAdminApps ? scriptsContent.adminScript : scriptsContent.userScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (localInstallers.length > 0 || (scriptsContent.hasAdminApps && scriptsContent.hasUserApps)) {
      setIsGeneratingZip(true);
      try {
        const zip = new JSZip();
        
        if (scriptsContent.hasAdminApps) {
          zip.file('1_Install_Admin.bat', scriptsContent.adminScript);
        }
        
        if (scriptsContent.hasUserApps) {
          zip.file('2_Install_User.bat', scriptsContent.userScript);
        }
        
        localInstallers.forEach(installer => {
          zip.file(installer.name, installer.file);
        });
        
        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AutoInstaller_Package.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Errore durante la generazione dello ZIP:", error);
      } finally {
        setIsGeneratingZip(false);
      }
    } else {
      const scriptContent = scriptsContent.hasAdminApps ? scriptsContent.adminScript : scriptsContent.userScript;
      const fileName = scriptsContent.hasAdminApps ? 'install_admin.bat' : 'install_user.bat';
      
      const blob = new Blob([scriptContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="h-screen bg-[#0B0C0E] text-[#D1D5DB] font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-14 shrink-0 border-b border-[#2D2F36] flex items-center justify-between px-6 bg-[#16181D]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <Terminal size={18} className="text-white" />
          </div>
          <h1 className="text-sm font-bold tracking-tight text-white">
            AUTO-INSTALLER <span className="ml-2 text-[10px] text-blue-400 border border-blue-900 px-1.5 py-0.5 rounded">GENERATOR</span>
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-8 text-[11px] font-medium text-slate-400 uppercase tracking-widest">
          <div className="flex gap-4">
            <span>Selected: {selectedIds.size + customPackages.length + localInstallers.length}</span>
          </div>
          <div className="w-10 h-10 border-l border-[#2D2F36] flex items-center justify-end">
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Column: Software Selection */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <div className="max-w-5xl mx-auto space-y-8">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Offline Installers */}
              <section className="bg-[#111318] p-5 rounded-lg border border-[#2D2F36]">
                <h2 className="text-[10px] text-slate-500 font-bold mb-3 uppercase tracking-widest flex items-center gap-2">
                  <FileArchive size={14} className="text-slate-500" />
                  Offline Installers (ZIP Bundle)
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Carica qui file <code className="bg-[#0B0C0E] px-1 py-0.5 rounded text-[10px] text-slate-300 border border-[#2D2F36]">.exe</code> o <code className="bg-[#0B0C0E] px-1 py-0.5 rounded text-[10px] text-slate-300 border border-[#2D2F36]">.msi</code>.
                </p>
                
                <div 
                  className={`border-2 border-dashed rounded transition-colors p-6 flex flex-col items-center justify-center cursor-pointer mb-4 ${
                    isDragging ? 'border-blue-500 bg-[#16181D]/80' : 'border-[#2D2F36] bg-[#0B0C0E] hover:bg-[#16181D] hover:border-blue-500/50'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileSelect} 
                    multiple 
                    accept=".exe,.msi" 
                    className="hidden" 
                  />
                  <UploadCloud size={32} className={`mb-3 transition-colors ${isDragging ? 'text-blue-500' : 'text-slate-500'}`} />
                  <span className="text-lg font-black tracking-widest text-white text-center mb-1">
                    {isDragging ? 'RILASCIA I FILE' : 'INSERISCI QUI'}
                  </span>
                  <span className="text-[11px] text-slate-400 text-center font-medium">
                    Trascina gli installer o clicca per esplorare
                  </span>
                  <span className="text-[10px] text-slate-500 mt-2 bg-[#0B0C0E] px-2 py-1 rounded border border-[#2D2F36]">Solo file .exe e .msi</span>
                </div>

                {localInstallers.length > 0 && (
                  <div className="space-y-2 mt-4">
                    {localInstallers.map((installer) => (
                      <div key={installer.name} className="flex flex-col gap-2 justify-between bg-[#16181D] border border-[#2D2F36] px-3 py-2 rounded text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-slate-300 truncate font-semibold" title={installer.name}>{installer.name}</span>
                          <span className="text-[10px] text-slate-500 shrink-0">({(installer.file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={installer.args}
                            onChange={(e) => updateLocalArgs(installer.name, e.target.value)}
                            placeholder="Parametri silenti..."
                            className="flex-1 rounded border border-[#2D2F36] bg-[#0B0C0E] px-2 py-1 text-[10px] focus:border-blue-500 outline-none text-slate-300 font-mono"
                          />
                          <button
                            onClick={() => removeLocalInstaller(installer.name)}
                            className="text-slate-500 hover:text-red-400 transition-colors bg-[#0B0C0E] p-1.5 rounded border border-[#2D2F36] shrink-0"
                            title="Rimuovi file"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Custom Packages */}
              <section className="bg-[#111318] p-5 rounded-lg border border-[#2D2F36]">
                <h2 className="text-[10px] text-slate-500 font-bold mb-3 uppercase tracking-widest flex items-center gap-2">
                  <Terminal size={14} className="text-slate-500" />
                  Custom Winget ID
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Se un programma non è in lista, inserisci il suo ID di Winget (es. <code className="bg-[#0B0C0E] px-1.5 py-0.5 rounded text-[10px] text-slate-300 border border-[#2D2F36]">Docker.DockerDesktop</code>).
                </p>
                <form onSubmit={addCustomPackage} className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newCustomPackage}
                    onChange={(e) => setNewCustomPackage(e.target.value)}
                    placeholder="ID Winget..."
                    className="flex-1 rounded border border-[#2D2F36] bg-[#0B0C0E] px-3 py-1.5 text-xs focus:border-blue-500 outline-none text-slate-300"
                  />
                  <button
                    type="submit"
                    disabled={!newCustomPackage.trim()}
                    className="bg-[#21242D] text-white px-4 py-1.5 rounded text-xs font-semibold hover:bg-[#2D2F36] border border-[#2D2F36] disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Plus size={14} />
                    Aggiungi
                  </button>
                </form>

                {customPackages.length > 0 && (
                  <div className="space-y-1.5 mt-4">
                    {customPackages.map((pkg) => (
                      <div key={pkg} className="flex items-center justify-between bg-[#16181D] border border-[#2D2F36] px-3 py-2 rounded text-xs">
                        <span className="font-mono text-slate-300">{pkg}</span>
                        <button
                          onClick={() => removeCustomPackage(pkg)}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                          title="Rimuovi"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {categories.map((category) => {
              const categorySoftware = softwareList.filter(s => s.categoryId === category.id);
              if (categorySoftware.length === 0) return null;
              
              return (
                <section key={category.id}>
                  <h2 className="text-[10px] text-slate-500 font-bold mb-3 uppercase tracking-widest flex items-center gap-2">
                    <Box size={14} className="text-slate-500" />
                    {category.name}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {categorySoftware.map((software) => {
                      const isSelected = selectedIds.has(software.id);
                      return (
                        <button
                          key={software.id}
                          onClick={() => toggleSelection(software.id)}
                          className={`flex items-center text-left p-3 rounded bg-[#16181D] border transition-colors ${
                            isSelected 
                              ? 'border-blue-600 bg-[#1A1C23]' 
                              : 'border-[#2D2F36] hover:border-slate-600 hover:bg-[#1A1C23]'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mr-3 ${
                            isSelected ? 'bg-blue-600 border-blue-600' : 'border-[#2D2F36] bg-[#0B0C0E]'
                          }`}>
                            {isSelected && <Check size={12} className="text-white" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className={`text-sm font-medium truncate ${isSelected ? 'text-white' : 'text-[#D1D5DB]'}`}>
                              {software.name}
                            </h3>
                            <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                              {software.wingetId}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Categories are now above this point */}
          </div>
        </div>

        {/* Right Column: Script Preview */}
        <aside className="w-full lg:w-[450px] border-l border-[#2D2F36] bg-[#111318] flex flex-col shrink-0">
          <div className="px-4 py-3 bg-[#16181D] border-b border-[#2D2F36] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {scriptsContent.hasAdminApps && scriptsContent.hasUserApps ? 'Pacchetto ZIP (Multi-Script)' : (scriptsContent.hasAdminApps ? '1_Install_Admin.bat' : '2_Install_User.bat')}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="text-slate-400 hover:text-white transition-colors"
              title="Copia negli appunti"
            >
              {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
            </button>
          </div>
          
          <div className="flex-1 overflow-auto p-4 custom-scrollbar bg-[#0B0C0E]">
            {scriptsContent.hasAdminApps && (
              <pre className="text-[11px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap break-all mb-8">
                {scriptsContent.adminScript}
              </pre>
            )}
            {scriptsContent.hasUserApps && (
              <pre className="text-[11px] font-mono text-blue-400 leading-relaxed whitespace-pre-wrap break-all">
                {scriptsContent.userScript}
              </pre>
            )}
          </div>

          <div className="p-4 bg-[#16181D] border-t border-[#2D2F36] shrink-0">
            <button
              onClick={handleDownload}
              disabled={(!scriptsContent.hasAdminApps && !scriptsContent.hasUserApps) || isGeneratingZip}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded py-2.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20"
            >
              {isGeneratingZip ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Compressione in corso...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Scarica Pacchetto {(localInstallers.length > 0 || (scriptsContent.hasAdminApps && scriptsContent.hasUserApps)) ? '(.zip)' : '(.bat)'}
                </>
              )}
            </button>
            <p className="text-center text-[10px] text-slate-500 mt-3 font-medium">
              {scriptsContent.hasAdminApps && scriptsContent.hasUserApps 
                ? 'Esegui il primo file come Amministratore, il secondo con doppio clic normale.'
                : (scriptsContent.hasAdminApps ? 'Esegui il file .bat come Amministratore.' : 'Fai doppio clic normale (NON come Amministratore).')
              }
            </p>
          </div>
        </aside>
      </main>

      {/* Global styles for custom scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0B0C0E;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #2D2F36;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4B5563;
        }
      `}</style>
    </div>
  );
}

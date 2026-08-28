import { Category, Software } from './types';

export const categories: Category[] = [
  { id: 'browser', name: 'Browser' },
  { id: 'media', name: 'Media & Comunicazione' },
  { id: 'office', name: 'Documenti & Ufficio' },
  { id: 'dev', name: 'Sviluppo' },
  { id: 'utility', name: 'Utilità' },
  { id: 'gaming', name: 'Gaming' },
];

export const softwareList: Software[] = [
  // Browser
  { id: 'chrome', name: 'Google Chrome', wingetId: 'Google.Chrome', categoryId: 'browser' },
  { id: 'firefox', name: 'Mozilla Firefox', wingetId: 'Mozilla.Firefox', categoryId: 'browser' },
  { id: 'brave', name: 'Brave Browser', wingetId: 'Brave.Brave', categoryId: 'browser' },
  { id: 'edge', name: 'Microsoft Edge', wingetId: 'Microsoft.Edge', categoryId: 'browser' },
  
  // Media & Messaging
  { id: 'vlc', name: 'VLC Media Player', wingetId: 'VideoLAN.VLC', categoryId: 'media' },
  { id: 'discord', name: 'Discord', wingetId: 'Discord.Discord', categoryId: 'media', isUserScope: true },
  { id: 'zoom', name: 'Zoom', wingetId: 'Zoom.Zoom', categoryId: 'media' },
  { id: 'spotify', name: 'Spotify', wingetId: 'Spotify.Spotify', categoryId: 'media', isUserScope: true },
  { id: 'telegram', name: 'Telegram', wingetId: 'Telegram.TelegramDesktop', categoryId: 'media', isUserScope: true },
  { id: 'whatsapp', name: 'WhatsApp', wingetId: '9NKSQGP7F2NH', categoryId: 'media', isUserScope: true, isStoreApp: true },
  
  // Documenti & Ufficio
  { id: 'adobereader', name: 'Adobe Acrobat Reader', wingetId: 'Adobe.Acrobat.Reader.64-bit', categoryId: 'office' },
  { id: 'foxitreader', name: 'Foxit PDF Reader', wingetId: 'Foxit.FoxitReader', categoryId: 'office' },
  { id: 'naps2', name: 'NAPS2', wingetId: 'Cyanfish.NAPS2', categoryId: 'office' },
  { id: 'dopdf', name: 'doPDF', wingetId: 'Softland.doPDF.11', categoryId: 'office' },

  // Sviluppo
  { id: 'vscode', name: 'Visual Studio Code', wingetId: 'Microsoft.VisualStudioCode', categoryId: 'dev' },
  { id: 'git', name: 'Git', wingetId: 'Git.Git', categoryId: 'dev' },
  { id: 'nodejs', name: 'Node.js', wingetId: 'OpenJS.NodeJS', categoryId: 'dev' },
  { id: 'python', name: 'Python 3', wingetId: 'Python.Python.3.11', categoryId: 'dev' },
  { id: 'docker', name: 'Docker Desktop', wingetId: 'Docker.DockerDesktop', categoryId: 'dev' },
  { id: 'notepadplusplus', name: 'Notepad++', wingetId: 'Notepad++.Notepad++', categoryId: 'dev' },

  // Utilità
  { id: '7zip', name: '7-Zip', wingetId: '7zip.7zip', categoryId: 'utility' },
  { id: 'winrar', name: 'WinRAR', wingetId: 'RARLab.WinRAR', categoryId: 'utility' },
  { id: 'ccleaner', name: 'CCleaner Slim', wingetId: 'Piriform.CCleaner.Slim', categoryId: 'utility' },
  { id: 'cdburnerxp', name: 'AnyBurn (Sostituto CDBurnerXP)', wingetId: 'PowerSoftware.AnyBurn', categoryId: 'utility' },
  { id: 'powertoys', name: 'PowerToys', wingetId: 'Microsoft.PowerToys', categoryId: 'utility' },
  { id: 'rufus', name: 'Rufus', wingetId: 'Rufus.Rufus', categoryId: 'utility' },
  { id: 'sysinternals', name: 'Sysinternals Suite', wingetId: 'Microsoft.Sysinternals', categoryId: 'utility' },
  { id: 'everything', name: 'Everything', wingetId: 'voidtools.Everything', categoryId: 'utility' },

  // Gaming
  { id: 'steam', name: 'Steam', wingetId: 'Valve.Steam', categoryId: 'gaming' },
  { id: 'epicgames', name: 'Epic Games Launcher', wingetId: 'EpicGames.EpicGamesLauncher', categoryId: 'gaming' },
  { id: 'gog', name: 'GOG Galaxy', wingetId: 'GOG.Galaxy', categoryId: 'gaming' },
];

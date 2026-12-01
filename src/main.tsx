import {MenuArtwork} from './MenuArtwork';
import {ServerDashboard} from './ServerDashboard';
import {type Software,type Page,serverPages,addonKind} from './navigation';
import {DeleteServerPanel} from './DeleteServerPanel';
import {AgentPanel} from './AgentPanel';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Channel, invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import './style.css';
import './redesign.css';
import { type DownloadProgress } from './download';
import { DownloadStatus as PaperDownloadStatus } from './DownloadStatus';
import { AddonsPanel } from './AddonsPanel';
import { FilesPanel } from './FilesPanel';
import { WorldsPanel } from './WorldsPanel';
import { PlayersPanel } from './PlayersPanel';
import {BackupsPanel} from './BackupsPanel';
import {ModpacksPanel} from './ModpacksPanel';
import {NetworkPanel} from './NetworkPanel';
import {MonitoringPanel} from './MonitoringPanel';
import {PropertiesPanel} from './PropertiesPanel';
const softwareLabels: Record<Software, string> = {paper:'Paper', vanilla:'Vanilla', purpur:'Purpur', fabric:'Fabric',forge:'Forge',neoforge:'NeoForge'};

type Server = { id: string; name: string; version: string; port: number; ramMb: number; eula: boolean; installed: boolean; javaMajor: number; software: Software; running: boolean; stopping: boolean; busy: boolean };
type Runtime = {path: string; major: number};
type Language = 'ru' | 'en';
const copy = {
  ru: { monitoring: 'Мониторинг', modpacks: 'Модпаки', files: 'Файлы', worlds: 'Миры', players: 'Игроки', overview: 'Мои серверы', console: 'Консоль', software: 'Сервер и Java', server: 'Обзор сервера', mods: 'Моды', playit: 'playit.gg', plugins: 'Плагины', properties: 'Настройки сервера', backups: 'Резервные копии', network: 'Подключение', settings: 'Настройки MineHost', create: 'Создать сервер', start: 'Запустить', stop: 'Остановить', folder: 'Открыть папку', online: 'Процесс запущен', offline: 'Остановлен', busy: 'Выполняется операция', subtitle: 'Ваш мир. Ваши правила.', empty: 'Здесь начинается ваш новый мир', emptyText: 'Создайте независимый Paper-сервер. Данные остаются на вашем компьютере.', name: 'Название', version: 'Версия Minecraft', ram: 'Память (MiB)', port: 'Порт', cancel: 'Отмена', save: 'Сохранить', refresh: 'Обновить', install: 'Скачать серверное ПО', eula: 'Я прочитал(а) и принимаю Minecraft EULA', downloadJava: 'Скачать Java runtime', checkJava: 'Найти Java', javaPath: 'Путь к java.exe (необязательно)', send: 'Отправить', command: 'Команда сервера, например list', search: 'Поиск по логам', plugin: 'Выбрать JAR', pluginRisk: 'Я понимаю, что плагины выполняют код с моими правами. Устанавливаю только доверенные файлы.', backup: 'Создать ZIP-копию', delete: 'Удалить сервер', closeWarning: 'Сначала остановите серверы, управляемый playit-агент и дождитесь завершения операций.', local: 'Локальный адрес', notice: '1.1.1 · 6 ядер · Modrinth', stoppedOnly: 'Изменения и резервные копии доступны после остановки сервера.', processing: 'Операция выполняется…', done: 'Готово', choose: 'Выберите сервер', light: 'Светлая тема', dark: 'Тёмная тема', confirmedJava: 'Скачать Temurin JRE с Adoptium в приватную папку MineHost? Java нужна только для Minecraft. Rust, Node.js и другие инструменты установлены не будут. Лицензии Java находятся в скачанном runtime.', consoleHint: 'Логи появятся после запуска. Наличие процесса ещё не означает готовность сервера: дождитесь строки Done.', backupsHint: 'Копия создаётся только при остановленном сервере: это сохраняет согласованность мира. Архив содержит все файлы профиля и хранится рядом с каталогом servers, в backups.', networkHint: 'На этом ПК подключайтесь по адресу ниже. Для LAN используйте IPv4 компьютера из настроек Windows. Открытие доступа через интернет требует отдельной настройки маршрутизатора и брандмауэра.', future: 'Туннели playit.gg, DNS и автоматическая настройка сети запланированы. MineHost сейчас не изменяет брандмауэр или маршрутизатор.', typeDelete: 'Уберите ненужные сетевые правила и пробросы в разделе «Подключение». Введите точное имя сервера; папка будет перемещена в trash:', loadVersions: 'Загрузить версии', error: 'Ошибка', propertiesHint: 'Редактор key=value. Перед сохранением создаётся .bak. Сохраните выделенный server-port. Проверка аккаунтов отключается с подтверждением риска; дополнительные сетевые слушатели не поддерживаются.' },
  en: { monitoring: 'Monitoring', modpacks: 'Modpacks', files: 'Files', worlds: 'Worlds', players: 'Players', overview: 'My servers', console: 'Console', software: 'Server & Java', server: 'Server overview', mods: 'Mods', playit: 'playit.gg', plugins: 'Plugins', properties: 'Server settings', backups: 'Backups', network: 'Connection', settings: 'MineHost settings', create: 'Create server', start: 'Start', stop: 'Stop', folder: 'Open folder', online: 'Process running', offline: 'Stopped', busy: 'Operation in progress', subtitle: 'Your world. Your rules.', empty: 'Your next world starts here', emptyText: 'Create an independent Paper server. Your data stays on your computer.', name: 'Name', version: 'Minecraft version', ram: 'Memory (MiB)', port: 'Port', cancel: 'Cancel', save: 'Save', refresh: 'Refresh', install: 'Download server software', eula: 'I have read and accept the Minecraft EULA', downloadJava: 'Download Java runtime', checkJava: 'Find Java', javaPath: 'Path to java.exe (optional)', send: 'Send', command: 'Server command, e.g. list', search: 'Search logs', plugin: 'Choose JAR', pluginRisk: 'I understand plugins execute code with my user permissions. I only install trusted files.', backup: 'Create ZIP backup', delete: 'Delete server', closeWarning: 'Stop all servers and the managed playit agent, and wait for operations before closing.', local: 'Local address', notice: '1.1.1 · 6 server types · Modrinth', stoppedOnly: 'Changes and backups require a stopped server.', processing: 'Working…', done: 'Done', choose: 'Select a server', light: 'Light theme', dark: 'Dark theme', confirmedJava: 'Download Temurin JRE from Adoptium into a private MineHost folder? Java is only needed for Minecraft. Rust, Node.js and development tools will not be installed. Java licenses are included in the downloaded runtime.', consoleHint: 'Logs appear after launch. A running process does not mean the server is ready: wait for the Done message.', backupsHint: 'Backups require a stopped server to keep world data consistent. The archive includes all profile files and is stored in backups, next to the servers directory.', networkHint: 'On this computer, connect with the address below. For LAN, use this PC’s IPv4 from Windows settings. Internet access requires separate router and firewall configuration.', future: 'playit.gg tunnels, DNS and automatic networking are planned. MineHost currently does not modify your firewall or router.', typeDelete: 'Remove unneeded network rules and mappings in Connection first. Type the exact server name; its folder will move to trash:', loadVersions: 'Load versions', error: 'Error', propertiesHint: 'Strict key=value editor. A .bak is saved before changes. Keep the assigned server-port. Disabling account authentication requires consent; extra network listeners are not supported.' }
};

function App() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('language') === 'en' ? 'en' : 'ru');
  const t = copy[language];
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') ?? 'dark');
  const [page, setPage] = useState<Page>('overview');
  const [servers, setServers] = useState<Server[]>([]);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [failure, setFailure] = useState(false);
  const [working, setWorking] = useState(false);
  const [downloads, setDownloads] = useState<Record<string, DownloadProgress>>({});
  const [creating, setCreating] = useState(false);
  const [versions, setVersions] = useState<string[]>([]);
  const [name, setName] = useState('Survival');
  const [version, setVersion] = useState('');
  const [software, setSoftware] = useState<Software>('paper');
  const [loaderVersion,setLoaderVersion]=useState('');
  const [port, setPort] = useState(25565);
  const [ram, setRam] = useState(2048);
  const [javaPath, setJavaPath] = useState('');
  const [javaInfo, setJavaInfo] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [logLevel, setLogLevel] = useState('all');
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [pluginConsent, setPluginConsent] = useState(false);
  const pageRef=useRef(page);
  const selectedRef = useRef(selected);
  const consentRef = useRef(pluginConsent);
  const logBox = useRef<HTMLPreElement>(null);
  const server = servers.find(s => s.id === selected);
  const refreshing = useRef<Promise<void> | null>(null);
  const refresh = useCallback(() => {
    if (refreshing.current) return refreshing.current;
    const request = (async () => {
    const list = await invoke<Server[]>('list_servers');
    setServers(current => JSON.stringify(current) === JSON.stringify(list) ? current : list);
    setSelected(current => list.some(s => s.id === current) ? current : '');
    })().finally(() => {refreshing.current = null;});
    refreshing.current = request;
    return request;
  }, []);
  const act = useCallback(async (fn: () => Promise<unknown>) => {
    setWorking(true); setMessage(''); setFailure(false);
    try { const result = await fn(); setMessage(typeof result === 'string' ? result : t.done); setFailure(false); }
    catch (e) { setMessage(String(e)); setFailure(true); }
    finally { setWorking(false); await refresh().catch(e => {setMessage(String(e)); setFailure(true);}); }
  }, [refresh, t.done]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('language', language); document.documentElement.lang = language; }, [language]);
  useEffect(()=>{pageRef.current=page;},[page]);
  useEffect(() => { setPluginConsent(false);selectedRef.current = selected; setJavaInfo(''); setJavaPath(''); setHistory([]); setHistoryIndex(-1); }, [selected]);
  useEffect(() => { consentRef.current = pluginConsent; }, [pluginConsent]);
  useEffect(() => { void refresh().catch(e => { setFailure(true); setMessage(String(e)); }); }, [refresh]);
  useEffect(() => {
    const update = () => {if (!document.hidden) void refresh().catch(e => {setFailure(true);setMessage(String(e));});};
    const timer = setInterval(update, 2000);
    document.addEventListener('visibilitychange', update);
    return () => {clearInterval(timer);document.removeEventListener('visibilitychange', update);};
  }, [refresh]);
  useEffect(() => {
    let disposed = false; const cleanups: (() => void)[] = [];
    const keep = (unlisten: () => void) => { if (disposed) unlisten(); else cleanups.push(unlisten); };
    void listen('servers-changed', () => {void refresh().catch(e => {setFailure(true);setMessage(String(e));});}).then(keep);
    void listen('exit-blocked', () => { setFailure(true); setMessage(t.closeWarning); }).then(keep);
    void getCurrentWebviewWindow().onDragDropEvent(event => {
      if (event.payload.type === 'drop' && ['mods','plugins'].includes(pageRef.current) && selectedRef.current && consentRef.current) {
        const id = selectedRef.current;
        const paths = event.payload.paths;
        void act(async () => { for (const source of paths) await invoke('import_addon', {id, source, consent: true}); });
      }
    }).then(keep);
    return () => { disposed = true; cleanups.forEach(fn => fn()); };
  }, [act, refresh, t.closeWarning]);
  useEffect(() => {
    setLogs([]);
    if (!selected || page !== 'console') return;
    let cancelled = false;let unlisten: (() => void) | undefined;let pending: string[] = [];let ready = false;
    const timer = setInterval(() => {if (ready && pending.length) {const batch = pending;pending = [];setLogs(lines => [...lines, ...batch].slice(-2000));}}, 250);
    void (async () => {
      const cleanup = await listen<{id:string;line:string}>('server-log', event => {
        if (!cancelled && event.payload.id === selected) {pending.push(event.payload.line);if (pending.length > 4000) pending.splice(0, 2000);}
      });
      if (cancelled) {cleanup();return;}unlisten = cleanup;
      const lines = await invoke<string[]>('server_logs', {id:selected});
      if (!cancelled) {
        // Events can arrive while the snapshot response is in transit. Retain its tail.
        const overlap = pending.lastIndexOf(lines[lines.length - 1]);
        pending = overlap >= 0 ? pending.slice(overlap + 1) : pending;
        setLogs(lines.slice(-2000));ready = true;
      }
    })().catch(e => {if (!cancelled) {setMessage(String(e));setFailure(true);}});
    return () => {cancelled = true;clearInterval(timer);unlisten?.();};
  }, [selected, page]);
  useEffect(() => { if (logBox.current) logBox.current.scrollTop = logBox.current.scrollHeight; }, [logs]);
  const call = (method: string, args: Record<string, unknown> = {}) => act(async () => {
    const result = await invoke(method, {id: selected, ...args});
    return method === 'stop_server' ? (language === 'ru' ? 'Команда остановки отправлена. Ожидаем сохранения мира и завершения процесса.' : 'Stop requested. Waiting for the world to save and the process to exit.') : result;
  });
  const downloadPaper = () => {
    const installerConsent=!!server&&['forge','neoforge'].includes(server.software)&&window.confirm(language==='ru'?'Запустить официальный установщик Forge/NeoForge через выбранную Java для подготовки Minecraft-сервера? Это не сборка MineHost. Сначала найдите или скачайте подходящую Java.':'Execute the official Forge/NeoForge installer using the selected Java to prepare a Minecraft server? This does not build MineHost. Detect or download the required Java first.');
    if(server&&['forge','neoforge'].includes(server.software)&&!installerConsent)return;
    const id = selected;
    void act(async () => {
      setDownloads(current => ({...current, [id]: {phase: 'resolving', downloaded: 0, total: null}}));
      const onProgress = new Channel<DownloadProgress>();
      onProgress.onmessage = progress => setDownloads(current => ({...current, [id]: progress}));
      try {
        await invoke('install_software', {id, onProgress, customPath:javaPath, installerConsent});
      } catch (error) {
        setDownloads(current => ({...current, [id]: {...current[id], phase: 'failed', error: String(error)}}));
        throw error;
      }
    });
  };
  const loadVersions = () => act(async () => { const values = await invoke<string[]>('software_versions', {software}); setVersions(values); if (values[0]) setVersion(values[0]); });
  const locked = working || server?.busy === true;
  const cannotEdit = locked || server?.running === true;
  const goHome=()=>{setSelected('');setPage('overview');};
  const openServer=(id:string)=>{setSelected(id);setPage('server');};
  const logPattern = logLevel === 'all' ? null : logLevel === 'minehost' ? /\[MineHost\]/ : new RegExp(`\\b${logLevel}\\b`);
  return <div className="app">
    <aside>
      <div className="brand"><span className="brand-icon">M</span><span>Mine<span className="accent">Host</span><small>MINECRAFT SERVER MANAGER</small></span></div>
      <div className="nav-label">MINEHOST 1.1</div>
      <nav aria-label={language==='ru'?'Навигация':'Navigation'}><button className={page==='overview'?'active':''} disabled={working} onClick={goHome}><MenuArtwork page="overview"/>{t.overview}</button>{server&&<><div className="selected-server"><MenuArtwork page="overview" className="server-avatar"/><div><strong>{server.name}</strong><small className={`selected-server-status ${server.stopping?'is-stopping':server.running?'is-running':'is-stopped'}`}>● {server.stopping?(language==='ru'?'Останавливается…':'Stopping…'):server.busy?t.busy:server.running?t.online:t.offline}</small><small>{softwareLabels[server.software]} · {server.version}</small></div></div>{serverPages(server.software).map(key=><button key={key} disabled={working} className={`nav-item nav-item-${key} ${page===key?'active':''} ${key==='delete'?'nav-danger':''}`} onClick={()=>setPage(key)}><MenuArtwork page={key}/>{t[key]}</button>)}</>}<button className={page==='settings'?'active':''} disabled={working} onClick={()=>setPage('settings')}><MenuArtwork page="settings"/>{t.settings}</button></nav>
      <div className="sidebar-bottom"><span className="local-dot"/> LOCAL · WINDOWS x64<p>{t.subtitle}</p></div>
    </aside>
    <main>
      <header><div className="breadcrumb">MineHost <span>/</span> {server&&page!=='overview'&&<>{server.name}<span>/</span></>} {t[page]}</div><div className="header-actions">{server&&<button className="connection-shortcut" disabled={working} onClick={()=>setPage('network')}><MenuArtwork page="network"/>{language==='ru'?'Соединение':'Connection'}</button>}<button onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}>{language.toUpperCase()}</button><button aria-label={theme === 'dark' ? t.light : t.dark} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'}</button></div></header>
      <div className={`content ${page==='server'?'content-dashboard':''}`}>
        <div className="page-title"><div><p className="eyebrow">{server?`${softwareLabels[server.software]} · MINECRAFT ${server.version}`:'MINEHOST · WINDOWS'}</p><h1>{page==='server'?server?.name:t[page]}</h1><p className="muted">{t.notice}</p></div>{page==='overview'&&<button className="primary" disabled={working} onClick={() => {setCreating(true); setPort(servers.reduce((p, s) => Math.max(p, s.port + 1), 25565));}}>＋ {t.create}</button>}</div>
        {(message || working) && <div role={failure ? 'alert' : 'status'} className={`notice ${failure ? 'error' : ''}`}>{working ? t.processing : message}<button aria-label="Close" onClick={() => setMessage('')}>×</button></div>}
        {page === 'overview' ? <>
          <div className="stats"><div><span>{t.overview}</span><strong>{servers.length.toString().padStart(2, '0')}</strong></div><div><span>{t.online}</span><strong className="accent">{servers.filter(s => s.running).length.toString().padStart(2, '0')}</strong></div><div><span>JAVA HEAP / 12 GiB</span><strong>{(servers.filter(s => s.running).reduce((sum, s) => sum + s.ramMb, 0) / 1024).toFixed(1)} <small>GiB</small></strong></div></div>
          {!servers.length && <div className="empty"><div className="world-icon">▧</div><h2>{t.empty}</h2><p>{t.emptyText}</p><button className="primary" onClick={() => setCreating(true)}>＋ {t.create}</button></div>}
          <div className="server-grid">{servers.map(s => <article className="server-card" key={s.id} onClick={e=>{if(!(e.target as HTMLElement).closest('button')&&!working)openServer(s.id);}}>
            <div className="server-banner"><span className="card-world-art" aria-hidden="true"/><span className={`status ${s.stopping ? 'stopping' : s.running ? 'online' : ''}`}>● {s.stopping ? (language==='ru'?'Останавливается…':'Stopping…') : s.busy ? t.busy : s.running ? t.online : t.offline}</span></div>
            <div className="card-body"><div className="server-name"><h2><button className="server-name-button" disabled={working} onClick={()=>openServer(s.id)}>{s.name}</button></h2><span>{softwareLabels[s.software]}</span></div><p className="muted">Minecraft {s.version} · {s.ramMb} MiB</p><div className="address">127.0.0.1:{s.port}<span>JAVA</span></div><div className="card-actions"><button className={s.running ? 'danger' : 'primary'} disabled={working || s.busy || s.stopping} onClick={() => {setSelected(s.id); void act(() => invoke(s.running ? 'stop_server' : 'start_server', {id:s.id, customPath: ''}));}}>{s.running ? '■' : '▶'} {s.stopping ? (language==='ru'?'Останавливается…':'Stopping…') : s.running ? t.stop : t.start}</button><button disabled={working} onClick={() => openServer(s.id)}>{language==='ru'?'Управлять →':'Manage →'}</button></div></div>
          </article>)}</div>
        </> : page === 'settings' ? <section className="panel"><h2>MineHost 1.1.1</h2><p>{t.notice}</p><p>{t.closeWarning}</p><p className="muted">{language==='ru'?'Миры и файлы серверов хранятся на этом компьютере. Обновления устанавливаются через готовый установщик.':'Server worlds and files are stored on this computer. Updates use the ready-made installer.'}</p><button disabled={working} onClick={()=>{if(window.confirm(language === 'ru' ? 'Остановить управляемый playit-агент и все его туннели?' : 'Stop the managed playit agent and all its tunnels?'))void act(()=>invoke('playit_stop',{consent:true}));}}>{language === 'ru' ? 'Остановить playit перед выходом' : 'Stop playit before exiting'}</button></section> : <>
          <div className="server-toolbar"><button disabled={working} onClick={goHome}>← {t.overview}</button><strong>{server?.name}</strong><span className={`status ${server?.stopping?'stopping':server?.running?'online':''}`}>● {server?.stopping?(language==='ru'?'Останавливается…':'Stopping…'):server?.busy?t.busy:server?.running?t.online:t.offline}</span><button disabled={!server||locked} onClick={()=>call('open_folder')}>{t.folder}</button></div>
          {server && <>
            {page === 'console' && <section className="panel console-panel"><div className="panel-heading"><h2>{server.name}</h2><button className={server.running ? 'danger' : 'primary'} disabled={locked || server.stopping} onClick={() => call(server.running ? 'stop_server' : 'start_server', {customPath: javaPath})}>{server.running ? t.stop : t.start}</button><button disabled={locked || !server.running || server.stopping} onClick={() => call('restart_server')}>{language === 'ru' ? 'Перезапустить' : 'Restart'}</button></div><p className="muted">{t.consoleHint}</p><input placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)}/><select aria-label={language === 'ru' ? 'Уровень логов' : 'Log level'} value={logLevel} onChange={e=>setLogLevel(e.target.value)}>{['all','INFO','WARN','ERROR','FATAL','DEBUG','TRACE','minehost'].map(level=><option key={level} value={level}>{level === 'all' ? (language === 'ru' ? 'Все сообщения' : 'All messages') : level}</option>)}</select><pre ref={logBox} className="logs" aria-live="off">{logs.filter(line => (!logPattern || logPattern.test(line)) && line.toLowerCase().includes(search.toLowerCase())).join('\n')}</pre><form className="command-line" onSubmit={e => {e.preventDefault(); const value = command; void act(async () => {await invoke('send_command', {id: selected, command: value}); setHistory(h => [value, ...h].slice(0,100)); setHistoryIndex(-1); setCommand('');});}}><span>›</span><input placeholder={t.command} value={command} disabled={!server.running || working} onChange={e => setCommand(e.target.value)} onKeyDown={e => {if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {e.preventDefault(); const i = Math.max(-1, Math.min(history.length - 1, historyIndex + (e.key === 'ArrowUp' ? 1 : -1))); setHistoryIndex(i); setCommand(history[i] ?? '');}}}/><button disabled={!server.running || working || !command.trim()}>{t.send}</button></form></section>}
            {page === 'software' && <section className="panel"><div className="panel-heading"><h2>{softwareLabels[server.software]} {server.version}</h2><span className="tag">Java {server.javaMajor}</span></div><p className="muted">{server.software === 'fabric' ? (language === 'ru' ? 'Fabric Meta не публикует checksum launcher: HTTPS и проверка формата JAR. Библиотеки и Minecraft будут загружены Fabric при первом запуске; следите за консолью.' : 'Fabric Meta provides no launcher checksum: HTTPS and JAR format verification. Fabric downloads libraries and Minecraft on first launch; watch the console.') : ({paper:'HTTPS · SHA-256', vanilla:'HTTPS · SHA-1 (Mojang)', purpur:'HTTPS · MD5 (Purpur API)', fabric:'',forge:'Official Maven · SHA-1 · Java installer',neoforge:'Official Maven · SHA-1 · Java installer'}[server.software])}</p><p className="muted">{t.stoppedOnly}</p><button className="primary" disabled={cannotEdit} onClick={downloadPaper}>↓ {t.install}</button>{downloads[server.id] && <PaperDownloadStatus progress={downloads[server.id]} language={language}/>}<div className="divider"/><label className="check"><input type="checkbox" checked={server.eula} disabled={cannotEdit || server.eula || !server.installed} onChange={e => {if(e.target.checked) void call('accept_eula', {consent:true});}}/>{t.eula}</label><p className="muted selectable">https://www.minecraft.net/eula</p><div className="divider"/><h2>Java runtime</h2><p className="muted">Temurin JRE · Windows x64 · SHA-256</p><label>{t.javaPath}<input placeholder="C:\Program Files\...\bin\java.exe" value={javaPath} onChange={e => setJavaPath(e.target.value)}/></label><div className="button-row"><button disabled={locked} onClick={() => act(async () => {const info = await invoke<Runtime>('java_status', {id:selected, customPath:javaPath}); setJavaInfo(`Java ${info.major} · ${info.path}`);})}>{t.checkJava}</button><button disabled={cannotEdit} onClick={() => {if (window.confirm(t.confirmedJava)) void act(async () => {const info = await invoke<Runtime>('install_java', {id: selected, consent:true}); setJavaInfo(`Java ${info.major} · ${info.path}`);});}}>{t.downloadJava}</button><button className="primary" disabled={locked || !server.eula || !server.installed || server.running} onClick={() => call('start_server', {customPath:javaPath})}>▶ {t.start}</button></div><p className="muted selectable">{javaInfo}</p></section>}
            {(page === 'mods'||page==='plugins')&&addonKind(server.software)===page&&<AddonsPanel key={server.id+page} kind={page} id={server.id} software={server.software} game={server.version} language={language} locked={locked} running={server.running} installedCore={server.installed} consent={pluginConsent} setConsent={setPluginConsent} act={act}/>}
            {page === 'files' && <FilesPanel key={server.id} id={server.id} language={language} locked={locked} running={server.running} act={act}/>}
            {page === 'worlds' && <WorldsPanel key={server.id} id={server.id} language={language} locked={locked} running={server.running} act={act}/>}
            {page === 'monitoring' && <MonitoringPanel key={server.id} id={server.id} names={Object.fromEntries(servers.map(s=>[s.id,s.name]))} language={language} locked={locked} customPath={javaPath} act={act}/>}
            {page === 'players' && <PlayersPanel key={server.id} id={server.id} language={language} locked={locked} running={server.running} act={act}/>}
            {page==='properties'&&<PropertiesPanel key={server.id} id={server.id} language={language} locked={locked} running={server.running} act={act}/>}
            {page==='delete'&&<DeleteServerPanel key={server.id} id={server.id} name={server.name} language={language} locked={locked} running={server.running} act={act} onDeleted={goHome}/>}
            {page==='playit'&&<AgentPanel key={server.id} id={server.id} language={language} locked={locked} act={act}/>}
            {page==='server'&&<ServerDashboard key={server.id} server={server} language={language} locked={locked} onCommand={command=>void call(command,{customPath:javaPath})} onPage={setPage}/>}
            {page === 'modpacks' && addonKind(server.software)==='mods' && <ModpacksPanel key={server.id} id={server.id} language={language} locked={locked} running={server.running} act={act}/>}
            {page === 'backups' && <BackupsPanel key={server.id} id={server.id} serverName={server.name} language={language} locked={locked} running={server.running} act={act}/>}
            {page === 'network' && <NetworkPanel key={server.id} id={server.id} port={server.port} language={language} locked={locked} act={act}/>}
          </>}
        </>}
        <footer>MineHost <span>LOCAL FIRST. BUILT IN THE CLOUD.</span></footer>
      </div>
    </main>
    {creating && <div className="modal-backdrop"><form className="modal" onSubmit={e => {e.preventDefault(); void act(async () => {const id = await invoke<string>('create_server', {name,version,port,ramMb:ram,software,loaderVersion:loaderVersion||null}); setSelected(id); setCreating(false); setPage('software');});}}><p className="eyebrow">A NEW ADVENTURE</p><h2>{t.create}</h2><label>{language === 'ru' ? 'Ядро сервера' : 'Server software'}<select value={software} disabled={working} onChange={e => {setSoftware(e.target.value as Software); setVersions([]); setVersion('');}}>{(Object.keys(softwareLabels) as Software[]).map(core => <option key={core} value={core}>{softwareLabels[core]}</option>)}</select></label>{['fabric','forge','neoforge'].includes(software)&&<label>{language==='ru'?'Версия загрузчика (пусто — последняя стабильная)':'Loader version (empty for latest stable)'}<input value={loaderVersion} maxLength={40} placeholder="0.18.4 / 52.1.0 / 21.1.203" onChange={e=>setLoaderVersion(e.target.value)}/></label>}<label>{t.name}<input value={name} required maxLength={80} onChange={e => setName(e.target.value)}/></label><div className="button-row"><button type="button" disabled={working} onClick={loadVersions}>{t.loadVersions}</button></div><label>{t.version}<select required value={version} onChange={e => setVersion(e.target.value)}><option value="">—</option>{versions.map(v => <option key={v}>{v}</option>)}</select></label><div className="form-grid"><label>{t.port}<input type="number" required min={1024} max={65535} value={port} onChange={e => setPort(Number(e.target.value))}/></label><label>{t.ram}<input type="number" required min={512} max={12288} step={256} value={ram} onChange={e => setRam(Number(e.target.value))}/></label></div><div className="button-row"><button type="button" disabled={working} onClick={() => setCreating(false)}>{t.cancel}</button><button className="primary" disabled={working || !version}>{t.create}</button></div></form></div>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

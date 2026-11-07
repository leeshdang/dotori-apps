import React, { useState, useMemo } from 'react';
import { 
  Folder, File, ChevronRight, CornerLeftUp, Search, 
  Archive, Lock, CheckSquare, FolderArchive, FileText,
  FileCode, FileSpreadsheet, Image as ImageIcon, Music, Video
} from 'lucide-react';
import { ArchiveItem, ArchiveInfo, Language } from '../types';
import { translations } from '../i18n/translations';

interface ArchiveViewerProps {
  theme: 'dotori' | 'fresh-white';
  archiveInfo: ArchiveInfo | null;
  items: ArchiveItem[];
  lang: Language;
  onExtractCurrent: () => void;
  onPreviewItem: (itemPath: string) => void;
}

export const ArchiveViewer: React.FC<ArchiveViewerProps> = ({
  theme,
  archiveInfo,
  items,
  lang,
  onExtractCurrent,
  onPreviewItem,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [currentDir, setCurrentDir] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<'name' | 'size' | 'packedSize' | 'modified'>('name');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Format bytes helper
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Filter items in current directory
  const currentItems = useMemo(() => {
    const normCurrent = currentDir ? currentDir.replace(/\/$/, '') + '/' : '';
    const dirMap = new Map<string, { isDir: boolean; name: string; fullPath: string; size: number; packedSize: number; modified: string; crc: string; encrypted: boolean }>();

    for (const item of items) {
      const itemPath = item.path;

      // Filter by search term if active
      if (searchTerm) {
        if (!item.name.toLowerCase().includes(searchTerm.toLowerCase())) {
          continue;
        }
      } else {
        // Hierarchy navigation
        if (normCurrent) {
          if (!itemPath.startsWith(normCurrent)) continue;
        }

        const sub = normCurrent ? itemPath.substring(normCurrent.length) : itemPath;
        const parts = sub.split('/');

        if (parts.length > 1) {
          // It's a folder in current directory
          const dirName = parts[0];
          const fullDirPath = normCurrent + dirName;
          if (!dirMap.has(dirName)) {
            dirMap.set(dirName, {
              isDir: true,
              name: dirName,
              fullPath: fullDirPath,
              size: 0,
              packedSize: 0,
              modified: item.modified,
              crc: '',
              encrypted: false,
            });
          }
          const d = dirMap.get(dirName)!;
          d.size += item.size;
          d.packedSize += item.packedSize;
          continue;
        }
      }

      // Single item in current dir
      dirMap.set(itemPath, {
        isDir: item.isDir,
        name: item.name,
        fullPath: itemPath,
        size: item.size,
        packedSize: item.packedSize,
        modified: item.modified,
        crc: item.crc,
        encrypted: item.encrypted,
      });
    }

    const list = Array.from(dirMap.values());

    // Sort
    list.sort((a, b) => {
      // Folders always first
      if (a.isDir && !b.isDir) return -1;
      if (!a.isDir && b.isDir) return 1;

      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });

    return list;
  }, [items, currentDir, searchTerm, sortField, sortAsc]);

  const handleRowClick = (fullPath: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedPaths(prev => {
        const next = new Set(prev);
        if (next.has(fullPath)) next.delete(fullPath);
        else next.add(fullPath);
        return next;
      });
    } else {
      setSelectedPaths(new Set([fullPath]));
    }
  };

  const handleRowDoubleClick = (item: { isDir: boolean; fullPath: string }) => {
    if (item.isDir) {
      setCurrentDir(item.fullPath);
      setSelectedPaths(new Set());
    } else {
      onPreviewItem(item.fullPath);
    }
  };

  const handleGoUp = () => {
    if (!currentDir) return;
    const parts = currentDir.split('/').filter(Boolean);
    parts.pop();
    setCurrentDir(parts.join('/'));
    setSelectedPaths(new Set());
  };

  const getFileIcon = (isDir: boolean, name: string) => {
    if (isDir) {
      return <Folder className="w-4 h-4 text-amber-500 shrink-0" />;
    }
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) {
      return <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" />;
    }
    if (['mp4', 'mkv', 'avi', 'mov', 'webm'].includes(ext)) {
      return <Video className="w-4 h-4 text-purple-500 shrink-0" />;
    }
    if (['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) {
      return <Music className="w-4 h-4 text-pink-500 shrink-0" />;
    }
    if (['zip', '7z', 'rar', 'tar', 'gz'].includes(ext)) {
      return <FolderArchive className="w-4 h-4 text-indigo-500 shrink-0" />;
    }
    if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'cpp', 'py'].includes(ext)) {
      return <FileCode className="w-4 h-4 text-sky-500 shrink-0" />;
    }
    if (['xlsx', 'xls', 'csv'].includes(ext)) {
      return <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
    return <FileText className={`w-4 h-4 shrink-0 ${isLight ? 'text-slate-400' : 'text-gray-400'}`} />;
  };

  const breadcrumbs = useMemo(() => {
    if (!currentDir) return [];
    return currentDir.split('/').filter(Boolean);
  }, [currentDir]);

  const totalRatio = archiveInfo?.totalSize && archiveInfo.totalSize > 0
    ? Math.round((archiveInfo.totalPackedSize / archiveInfo.totalSize) * 100)
    : 100;

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden transition-colors duration-150 ${
      isLight ? 'bg-[#F8FAFC]' : 'bg-[#0A0A0F]/60'
    }`}>
      {/* Path Breadcrumb & Search Bar */}
      <div className={`h-12 px-4 flex items-center justify-between border-b gap-3 shrink-0 ${
        isLight 
          ? 'bg-white border-slate-200 text-slate-700 shadow-xs' 
          : 'border-white/10 bg-white/5 backdrop-blur-md text-gray-300'
      }`}>
        <div className="flex items-center gap-1.5 text-xs overflow-x-auto custom-scrollbar flex-1">
          <button
            onClick={() => setCurrentDir('')}
            className={`flex items-center gap-1 font-semibold px-2 py-1 rounded-lg transition shrink-0 cursor-pointer ${
              isLight 
                ? 'text-indigo-600 hover:text-indigo-800 hover:bg-slate-100' 
                : 'text-indigo-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>ROOT</span>
          </button>

          {breadcrumbs.map((b, idx) => {
            const pathUpTo = breadcrumbs.slice(0, idx + 1).join('/');
            return (
              <React.Fragment key={idx}>
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-slate-400' : 'text-gray-600'}`} />
                <button
                  onClick={() => setCurrentDir(pathUpTo)}
                  className={`px-2 py-1 rounded-lg transition shrink-0 cursor-pointer font-medium ${
                    isLight 
                      ? 'text-slate-700 hover:text-slate-950 hover:bg-slate-100' 
                      : 'text-gray-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {b}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-48 sm:w-64 shrink-0">
          <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
            isLight ? 'text-slate-400' : 'text-gray-400'
          }`} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`w-full pl-8 pr-3 py-1 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 ${
              isLight 
                ? 'bg-slate-100 border border-slate-300 text-slate-800 placeholder-slate-400' 
                : 'bg-black/40 border border-white/10 text-gray-200'
            }`}
          />
        </div>
      </div>

      {/* Table Header */}
      <div className={`h-9 px-4 grid grid-cols-12 items-center text-[11px] font-semibold border-b shrink-0 select-none ${
        isLight 
          ? 'bg-slate-100 text-slate-600 border-slate-200' 
          : 'bg-[#12131D]/80 text-gray-400 border-white/10'
      }`}>
        <div 
          onClick={() => { setSortField('name'); setSortAsc(!sortAsc); }}
          className={`col-span-5 flex items-center gap-1 cursor-pointer transition ${
            isLight ? 'hover:text-slate-900' : 'hover:text-white'
          }`}
        >
          <span>{t.fileName}</span>
          {sortField === 'name' && (sortAsc ? '▲' : '▼')}
        </div>
        <div 
          onClick={() => { setSortField('size'); setSortAsc(!sortAsc); }}
          className={`col-span-2 text-right cursor-pointer transition ${
            isLight ? 'hover:text-slate-900' : 'hover:text-white'
          }`}
        >
          <span>{t.fileSize}</span>
          {sortField === 'size' && (sortAsc ? '▲' : '▼')}
        </div>
        <div 
          onClick={() => { setSortField('packedSize'); setSortAsc(!sortAsc); }}
          className={`col-span-2 text-right cursor-pointer transition ${
            isLight ? 'hover:text-slate-900' : 'hover:text-white'
          }`}
        >
          <span>{t.packedSize}</span>
          {sortField === 'packedSize' && (sortAsc ? '▲' : '▼')}
        </div>
        <div className="col-span-1 text-center hidden md:block">
          <span>{t.ratio}</span>
        </div>
        <div 
          onClick={() => { setSortField('modified'); setSortAsc(!sortAsc); }}
          className={`col-span-2 text-right cursor-pointer transition pr-2 ${
            isLight ? 'hover:text-slate-900' : 'hover:text-white'
          }`}
        >
          <span>{t.modifiedDate}</span>
          {sortField === 'modified' && (sortAsc ? '▲' : '▼')}
        </div>
      </div>

      {/* Table Body */}
      <div className={`flex-1 overflow-y-auto custom-scrollbar select-none divide-y ${
        isLight ? 'divide-slate-200/60' : 'divide-white/5'
      }`}>
        {/* Go Up Directory Item */}
        {currentDir && !searchTerm && (
          <div
            onDoubleClick={handleGoUp}
            className={`px-4 py-2 flex items-center gap-2 text-xs font-medium cursor-pointer transition ${
              isLight ? 'hover:bg-slate-100 text-indigo-700' : 'hover:bg-white/5 text-indigo-300'
            }`}
          >
            <CornerLeftUp className="w-4 h-4 text-indigo-500" />
            <span>[..] {t.parentFolder}</span>
          </div>
        )}

        {currentItems.length === 0 ? (
          <div className={`h-48 flex items-center justify-center text-xs ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>
            {searchTerm ? '검색 결과가 없습니다.' : '폴더가 비어 있습니다.'}
          </div>
        ) : (
          currentItems.map((item) => {
            const isSelected = selectedPaths.has(item.fullPath);
            const ratio = item.size > 0 ? Math.round((item.packedSize / item.size) * 100) : 0;

            return (
              <div
                key={item.fullPath}
                onClick={(e) => handleRowClick(item.fullPath, e)}
                onDoubleClick={() => handleRowDoubleClick(item)}
                className={`px-4 py-2 grid grid-cols-12 items-center text-xs transition cursor-pointer ${
                  isSelected
                    ? isLight
                      ? 'bg-pink-50 text-slate-900 font-semibold'
                      : 'bg-pink-500/20 text-white'
                    : isLight
                    ? 'text-slate-800 hover:bg-slate-100/80'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {/* Name */}
                <div className="col-span-5 flex items-center gap-2 min-w-0 pr-2">
                  {getFileIcon(item.isDir, item.name)}
                  <span className="truncate font-medium">{item.name}</span>
                  {item.encrypted && (
                    <span title="암호화됨">
                      <Lock className="w-3 h-3 text-pink-500 shrink-0" />
                    </span>
                  )}
                </div>

                {/* Original Size */}
                <div className={`col-span-2 text-right font-mono text-[11px] ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                  {item.isDir ? '<DIR>' : formatBytes(item.size)}
                </div>

                {/* Packed Size */}
                <div className={`col-span-2 text-right font-mono text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                  {item.isDir ? '-' : formatBytes(item.packedSize)}
                </div>

                {/* Ratio */}
                <div className={`col-span-1 text-center font-mono text-[11px] hidden md:block ${
                  isLight ? 'text-indigo-600' : 'text-indigo-300'
                }`}>
                  {item.isDir ? '-' : `${ratio}%`}
                </div>

                {/* Modified */}
                <div className={`col-span-2 text-right font-mono text-[11px] truncate pr-2 ${
                  isLight ? 'text-slate-500' : 'text-gray-400'
                }`}>
                  {item.modified || '-'}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className={`h-9 px-4 flex items-center justify-between border-t text-[11px] shrink-0 select-none ${
        isLight 
          ? 'bg-white border-slate-200 text-slate-600 shadow-inner' 
          : 'bg-[#090A10]/90 border-white/10 text-gray-400'
      }`}>
        <div className="flex items-center gap-4">
          <span>{currentItems.length} {t.itemsCount}</span>
          {selectedPaths.size > 0 && (
            <span className="text-pink-500 font-semibold">{selectedPaths.size} {t.selectedCount}</span>
          )}
          {archiveInfo && (
            <span className={`hidden sm:inline-block ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>
              | 포맷: <span className={`font-bold uppercase ${isLight ? 'text-slate-800' : 'text-gray-300'}`}>{archiveInfo.type}</span>
            </span>
          )}
        </div>

        {archiveInfo && (
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>{t.totalFiles}: <strong className={isLight ? 'text-slate-900' : 'text-gray-200'}>{archiveInfo.totalFiles}</strong></span>
            <span>{t.totalSize}: <strong className={isLight ? 'text-slate-900' : 'text-gray-200'}>{formatBytes(archiveInfo.totalSize)}</strong></span>
            <span>{t.totalPacked}: <strong className="text-pink-500">{formatBytes(archiveInfo.totalPackedSize)}</strong> ({totalRatio}%)</span>
          </div>
        )}
      </div>
    </div>
  );
};

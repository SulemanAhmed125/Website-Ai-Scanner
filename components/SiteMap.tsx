import React, { useState, useMemo } from 'react';
import type { DiscoveredLink, LinkStatus, DiscoveredAsset, AssetType } from '../types';
import { CORS_PROXY_URL } from '../constants';
import { LinkIcon } from './icons/LinkIcon';
import { ScanIcon } from './icons/ScanIcon';
import { XIcon } from './icons/XIcon';

type FilterStatus = LinkStatus | 'all';
type AssetFilter = AssetType | 'pages' | 'all';

interface AssetExplorerProps {
  links: DiscoveredLink[];
  assets: DiscoveredAsset[];
  onClose: () => void;
  onManualScan: (url: string) => void;
  onFullScan: () => void;
  isFullScanning: boolean;
  onStopFullScan: () => void;
}

const getStatusIndicator = (status: LinkStatus) => {
  switch (status) {
    case 'scanned':
      return <div className="h-2.5 w-2.5 rounded-full bg-green-500" title="Scanned"></div>;
    case 'scanning':
      return <div className="h-2.5 w-2.5 rounded-full bg-yellow-500 animate-pulse" title="Scanning..."></div>;
    case 'failed':
      return <div className="h-2.5 w-2.5 rounded-full bg-rose-500" title="Failed"></div>;
    case 'pending':
    default:
      return <div className="h-2.5 w-2.5 rounded-full bg-slate-400" title="Pending"></div>;
  }
};

const AssetExplorer: React.FC<AssetExplorerProps> = ({ links, assets, onClose, onManualScan, onFullScan, isFullScanning, onStopFullScan }) => {
  const [activeTab, setActiveTab] = useState<AssetFilter>('pages');
  
  const pendingCount = useMemo(() => links.filter(l => l.status === 'pending').length, [links]);
  
  const filteredLinks = useMemo(() => {
    return links.sort((a,b) => a.url.localeCompare(b.url));
  }, [links]);

  const filteredAssets = useMemo(() => {
    if (activeTab === 'pages') return [];
    return assets.filter(a => a.type === activeTab)
                 .sort((a,b) => a.url.localeCompare(b.url));
  }, [assets, activeTab]);

  const exportToCSV = () => {
    const allItems = [
      ...links.map(l => ({ type: 'page', url: l.url, status: l.status })),
      ...assets.map(a => ({ type: a.type, url: a.url, status: 'discovered' }))
    ];
    let csvContent = "data:text/csv;charset=utf-8,type,url,status\n";
    allItems.forEach(item => {
        csvContent += `${item.type},"${item.url}","${item.status}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "website_assets.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderLinkRow = (link: DiscoveredLink) => {
    const url = new URL(link.url);
    const displayPath = url.pathname + url.search + url.hash;
    
    return (
       <div key={link.url} className="flex items-center justify-between gap-3 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50">
          <div className="flex items-center gap-3 min-w-0">
            {getStatusIndicator(link.status)}
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-700 dark:text-slate-300 truncate" title={link.url}>
              {displayPath === '/' ? '/ (Home)' : displayPath}
            </a>
          </div>
          {link.status === 'pending' && (
            <button
              onClick={() => onManualScan(link.url)}
              disabled={isFullScanning}
              className="p-1.5 text-slate-500 hover:text-sky-500 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
              title="Scan this page"
            >
              <ScanIcon className="h-4 w-4" />
            </button>
          )}
        </div>
    )
  }

   const renderAssetRow = (asset: DiscoveredAsset) => {
    const url = new URL(asset.url);
    const displayPath = url.pathname + url.search + url.hash;

    if (asset.type === 'image') {
        const thumbnailUrl = `${CORS_PROXY_URL}${encodeURIComponent(asset.url)}`;
        return (
             <div key={asset.url} className="flex items-center gap-3 p-2 min-w-0 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50">
                <img src={thumbnailUrl} alt="thumbnail" className="h-10 w-10 object-cover rounded-md bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-700" />
                <div className="flex-1 min-w-0">
                    <a href={asset.url} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-700 dark:text-slate-300 truncate block" title={asset.url}>
                        {displayPath}
                    </a>
                </div>
            </div>
        )
    }

    // Default rendering for PDFs and Videos
    return (
       <div key={asset.url} className="flex items-center gap-3 p-2 min-w-0 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50">
          <div className="h-10 w-10 flex items-center justify-center bg-slate-200 dark:bg-slate-700 rounded-md shrink-0 border border-slate-200 dark:border-slate-700">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{asset.type}</span>
          </div>
          <div className="flex-1 min-w-0">
             <a href={asset.url} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-700 dark:text-slate-300 truncate block" title={asset.url}>
                {displayPath}
            </a>
          </div>
        </div>
   )
   }

  const tabs: {id: AssetFilter; label: string; count: number}[] = [
    {id: 'pages', label: 'Pages', count: links.length},
    {id: 'image', label: 'Images', count: assets.filter(a => a.type === 'image').length},
    {id: 'pdf', label: 'PDFs', count: assets.filter(a => a.type === 'pdf').length},
    {id: 'video', label: 'Videos', count: assets.filter(a => a.type === 'video').length},
  ]

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-black/60 z-30 animate-fade-in-fast" />
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 z-40 shadow-2xl flex flex-col animate-slide-in-left">
        <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Asset Explorer</h2>
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
                <XIcon className="h-6 w-6" />
            </button>
        </header>
        
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            {!isFullScanning ? (
                <button onClick={onFullScan} disabled={pendingCount === 0} className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Scan All Pending ({pendingCount})
                </button>
            ) : (
                 <button onClick={onStopFullScan} className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Stop Full Scan
                </button>
            )}
            <button onClick={exportToCSV} className="w-full mt-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">
                Export CSV
            </button>
        </div>

        <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-800 p-2">
           <div className="flex items-center justify-center gap-1">
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 text-center p-2 text-sm font-semibold rounded-md transition-colors ${activeTab === tab.id ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                        {tab.label} ({tab.count})
                    </button>
                ))}
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {activeTab === 'pages' && filteredLinks.map(renderLinkRow)}
            {activeTab !== 'pages' && filteredAssets.map(renderAssetRow)}
        </div>
      </div>
    </>
  );
};

export default AssetExplorer;
import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Building2,
  Globe,
  Phone,
  Mail,
  Star,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Download,
  Filter,
  Sparkles,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { DiscoveredLead } from '../types/index.ts';
import { api } from '../services/api.ts';

interface LeadFinderViewProps {
  onLeadsImported: () => void;
  onSelectLeadById?: (id: string) => void;
}

export const LeadFinderView: React.FC<LeadFinderViewProps> = ({
  onLeadsImported,
  onSelectLeadById,
}) => {
  const [keyword, setKeyword] = useState('Cybersecurity');
  const [category, setCategory] = useState('IT & Software Services');
  const [city, setCity] = useState('Austin');
  const [state, setState] = useState('TX');
  const [country, setCountry] = useState('United States');
  const [radius, setRadius] = useState<number>(25);

  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<DiscoveredLead[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [importTag, setImportTag] = useState('Google Maps Q3');
  const [importing, setImporting] = useState(false);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setImportSuccessMessage(null);
    try {
      const data = await api.searchFinderBusinesses({
        keyword,
        category,
        city,
        state,
        country,
        radius,
      });
      setResults(data);
      setHasSearched(true);
      // Automatically pre-select non-duplicate items
      const nonDups = data.filter((d) => !d.isDuplicate).map((d) => d.id);
      setSelectedIds(nonDups);
    } catch (err: any) {
      alert(err.message || 'Error searching business listings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllNonDuplicates = () => {
    const nonDups = results.filter((d) => !d.isDuplicate).map((d) => d.id);
    if (selectedIds.length === nonDups.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(nonDups);
    }
  };

  const handleImportSelected = async () => {
    const toImport = results.filter((r) => selectedIds.includes(r.id));
    if (toImport.length === 0) return;

    setImporting(true);
    try {
      const res = await api.importFinderLeads(
        toImport,
        importTag ? [importTag] : ['Lead Finder']
      );
      setImportSuccessMessage(
        `Successfully imported ${res.importedCount} new verified leads into your CRM database.`
      );
      onLeadsImported();
      // Re-run search to update duplicate flags
      const updated = await api.searchFinderBusinesses({
        keyword,
        category,
        city,
        state,
        country,
        radius,
      });
      setResults(updated);
      setSelectedIds([]);
    } catch (err: any) {
      alert(err.message || 'Failed to import leads');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div id="view-lead-finder" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Compliance Callout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Search className="w-5 h-5 text-indigo-600" />
            Lead Finder & Public Business Directory
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Discover verified B2B prospects from public business registries, Google Maps, and authorized business portals.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Strictly Public Business Information • Deduplicated on Ingestion</span>
        </div>
      </div>

      {/* Search Filter Controls Card */}
      <form
        onSubmit={handleSearch}
        className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Keyword */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Search Keyword / Business Type
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                id="input-finder-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. Cybersecurity, Dental, Logistics, Cloud..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Category */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Industry Category
            </label>
            <input
              id="input-finder-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Healthcare, Legal, Tech..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* City */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              City
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                id="input-finder-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Austin, Boston, Chicago"
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* State / Region */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              State / Region
            </label>
            <input
              id="input-finder-state"
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g. TX, CA, NY"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Search Button */}
          <div className="lg:col-span-1 flex items-end">
            <button
              id="btn-finder-submit"
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
            >
              {isLoading ? (
                <>Searching...</>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  Search Leads
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <span>Radius: <strong>{radius} miles</strong></span>
            <span>Country: <strong>{country}</strong></span>
          </div>
          <div className="text-[11px] text-slate-400">
            Powered by public place data & verified business domain resolution
          </div>
        </div>
      </form>

      {/* Success Notification Banner */}
      {importSuccessMessage && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{importSuccessMessage}</span>
          </div>
          <button
            onClick={() => setImportSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Results Header / Bulk Import Bar */}
      {hasSearched && (
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              id="btn-finder-select-all"
              type="button"
              onClick={handleSelectAllNonDuplicates}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Select All Non-Duplicates ({results.filter((r) => !r.isDuplicate).length})
            </button>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-600">
              Selected: <strong>{selectedIds.length}</strong> of {results.length} discovered
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-700">
              <span>Tag:</span>
              <input
                type="text"
                value={importTag}
                onChange={(e) => setImportTag(e.target.value)}
                placeholder="Import tag..."
                className="px-2 py-1 rounded border border-slate-200 text-xs w-32 focus:outline-hidden"
              />
            </div>

            <button
              id="btn-finder-import-selected"
              onClick={handleImportSelected}
              disabled={selectedIds.length === 0 || importing}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              {importing ? 'Importing...' : `Import ${selectedIds.length} to CRM`}
            </button>
          </div>
        </div>
      )}

      {/* Discovered Leads Cards Grid */}
      {results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all ${
                  item.isDuplicate
                    ? 'bg-slate-50/70 border-slate-200 opacity-80'
                    : isSelected
                    ? 'bg-indigo-50/40 border-indigo-300 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id={`check-lead-${item.id}`}
                      disabled={item.isDuplicate}
                      checked={isSelected}
                      onChange={() => handleToggleSelect(item.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:cursor-not-allowed"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {item.companyName}
                        </h4>
                        {item.isDuplicate ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Already in CRM (Duplicate)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            New Discovered
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {item.city}, {item.state}
                        </span>
                      </div>
                    </div>
                  </div>

                  {item.rating && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold shrink-0">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{item.rating}</span>
                      <span className="text-[10px] text-amber-600 font-normal">
                        ({item.reviewCount})
                      </span>
                    </div>
                  )}
                </div>

                {/* Details Row */}
                <div className="mt-3.5 pt-3 border-t border-slate-100/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.email || 'Verified via domain'}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{item.phone || 'Public switchboard available'}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:underline truncate"
                    >
                      {item.website}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <a
                      href={item.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-600 hover:text-indigo-600 flex items-center gap-1"
                    >
                      Google Profile <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Lead Contact Info & Socials */}
                {item.contactName && (
                  <div className="mt-2 text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded flex items-center justify-between">
                    <span>Key Decision Maker: <strong className="text-slate-700">{item.contactName}</strong></span>
                    {item.socialLinks?.linkedin && (
                      <a
                        href={item.socialLinks.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-600 hover:underline text-[10px]"
                      >
                        LinkedIn Company
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : hasSearched ? (
        <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-500 text-sm">
          No businesses found matching this query. Try broadening your keyword or location criteria.
        </div>
      ) : (
        <div className="p-10 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Ready to find high-intent business leads
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Enter an industry keyword and target city above, then click Search to discover businesses, verify emails, and populate your sales pipeline.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

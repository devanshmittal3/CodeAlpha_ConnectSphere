import React, { useState } from 'react';
import { Search, User, Hash } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';

/**
 * Global search popup modal placeholder for Phase 6 debounced queries.
 */
const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Search ConnectSphere">
      <div className="space-y-4">
        <Input
          type="text"
          placeholder="Search users, tags, or discussions..."
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />

        <div className="pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Quick Suggestions
          </div>
          <div className="space-y-2">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 cursor-pointer transition-colors">
              <Hash className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">#MERNStackArchitecture</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 cursor-pointer transition-colors">
              <User className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">@sarah_dev (Sarah Jenkins)</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SearchModal;

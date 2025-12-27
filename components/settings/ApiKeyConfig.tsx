import React, { useState } from 'react';
import { BrainCircuit, ShieldCheck, AlertTriangle, Key, Lock } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../utils/translations';
import { saveApiKey, removeApiKey } from '../../services/storage/apiKeyStorage';
import { isCryptoAvailable } from '../../services/crypto';

interface ApiKeyConfigProps {
  aiConfigured: boolean;
  onRefreshAiStatus: () => void;
  language: Language;
}

export const ApiKeyConfig: React.FC<ApiKeyConfigProps> = ({
  aiConfigured,
  onRefreshAiStatus,
  language,
}) => {
  const [tempApiKey, setTempApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const text = translations[language];
  const isEncrypted = isCryptoAvailable();

  const handleSaveApiKey = async () => {
    if (!tempApiKey.includes('.')) {
      alert(text.apikey_invalid);
      return;
    }

    setSaving(true);
    try {
      await saveApiKey(tempApiKey);
      onRefreshAiStatus();
      setTempApiKey('');
      alert(text.apikey_saved_msg);
    } catch (e) {
      console.error('Failed to save API key:', e);
      alert('Failed to save API key');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveApiKey = async () => {
    try {
      await removeApiKey();
      onRefreshAiStatus();
    } catch (e) {
      console.error('Failed to remove API key:', e);
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">{text.apikey_label}</span>
        </div>
        <div className="flex items-center gap-2">
          {isEncrypted && (
            <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              <Lock className="w-2.5 h-2.5" />
              {language === 'zh' ? '加密' : 'Encrypted'}
            </span>
          )}
          {aiConfigured ? (
            <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
              <ShieldCheck className="w-3 h-3" />
              Active
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
              <AlertTriangle className="w-3 h-3" />
              Missing
            </span>
          )}
        </div>
      </div>

      {!aiConfigured ? (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-500 leading-normal">{text.apikey_description}</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Key className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="password"
                value={tempApiKey}
                onChange={e => setTempApiKey(e.target.value)}
                placeholder={text.apikey_placeholder}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <button
              onClick={handleSaveApiKey}
              disabled={saving}
              className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {saving ? '...' : text.apikey_save}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-100">
          <span className="text-xs text-gray-500 font-mono">.................</span>
          <button
            onClick={handleRemoveApiKey}
            className="text-xs text-red-500 hover:text-red-700 font-medium"
          >
            {text.apikey_remove}
          </button>
        </div>
      )}
    </div>
  );
};

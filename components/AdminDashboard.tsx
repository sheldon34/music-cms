import React, { useMemo, useState } from 'react';
import { Trash2, Edit2, Plus, Save, X, Music, Calendar, ShoppingBag } from 'lucide-react';
import { EventsDto, MerchandiseDto, TrackDto, EventStatus, TrackSource } from '../types';
import { EventService, MerchandiseService, TrackService, UploadService } from '../services/api';

interface AdminDashboardProps {
  events: EventsDto[];
  merch: MerchandiseDto[];
  tracks: TrackDto[];
  refreshData: () => void;
  onClose: () => void;
}

type Tab = 'EVENTS' | 'MERCH' | 'MUSIC';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ events, merch, tracks, refreshData, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('EVENTS');
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const canUploadImage = useMemo(() => {
    return Boolean(import.meta.env.VITE_MEDIA_UPLOAD_URL || import.meta.env.VITE_MEDIA_UPLOAD_PATH);
  }, []);

  // --- Handlers ---

  const handleDelete = async (id: number, type: Tab) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      if (type === 'EVENTS') await EventService.delete(id);
      if (type === 'MERCH') await MerchandiseService.delete(id);
      if (type === 'MUSIC') await TrackService.delete(id);
      refreshData();
    } catch (err) {
      console.error(err);
      setError("Failed to delete item.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setImageUploadError(null);
    try {
      // If a file is selected, upload it first and store only the resulting CDN URL in the payload.
      if (imageFile && (activeTab === 'EVENTS' || activeTab === 'MERCH')) {
        if (!canUploadImage) {
          throw new Error(
            'Image upload endpoint not configured. Set VITE_MEDIA_UPLOAD_PATH (relative) or VITE_MEDIA_UPLOAD_URL (absolute), or paste a CDN URL directly.'
          );
        }

        setIsUploadingImage(true);
        const uploadedUrl = await UploadService.uploadImage(imageFile);
        setIsUploadingImage(false);

        if (activeTab === 'EVENTS') {
          setEditingItem({ ...editingItem, imageUrl: uploadedUrl });
          editingItem.imageUrl = uploadedUrl;
        }
        if (activeTab === 'MERCH') {
          setEditingItem({ ...editingItem, merchandiseImg: uploadedUrl });
          editingItem.merchandiseImg = uploadedUrl;
        }

        setImageFile(null);
      }

      if (activeTab === 'EVENTS') {
        const payload = editingItem as EventsDto;
        if (isCreating) await EventService.create(payload);
        else await EventService.update(payload.id, payload);
      } else if (activeTab === 'MERCH') {
        const payload = editingItem as MerchandiseDto;
        if (isCreating) await MerchandiseService.create(payload);
        else await MerchandiseService.update(payload.merchandiseId, payload);
      } else if (activeTab === 'MUSIC') {
        const payload = editingItem as TrackDto;
        if (isCreating) await TrackService.create(payload);
        else await TrackService.update(payload.id, payload);
      }
      setEditingItem(null);
      setIsCreating(false);
      refreshData();
    } catch (err) {
      console.error(err);
      setIsUploadingImage(false);
      setError("Failed to save item. Check console for details.");
    }
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setIsCreating(false);
    setError(null);
    setImageFile(null);
    setIsUploadingImage(false);
    setImageUploadError(null);
  };

  const startCreate = () => {
    setError(null);
    setIsCreating(true);
    setImageFile(null);
    setIsUploadingImage(false);
    setImageUploadError(null);
    if (activeTab === 'EVENTS') {
      setEditingItem({
        title: '', venueName: '', location: '', startDate: new Date().toISOString().split('T')[0],
        ticketLink: '', imageUrl: '', status: EventStatus.UPCOMING
      } as Partial<EventsDto>);
    } else if (activeTab === 'MERCH') {
      setEditingItem({
        merchandiseName: '', merchandisePrice: 'Ksh ', merchandiseImg: '', merchandiseDetail: ''
      } as Partial<MerchandiseDto>);
    } else if (activeTab === 'MUSIC') {
      setEditingItem({
        title: '', videoId: '', type: TrackSource.YOUTUBE, storageUrl: ''
      } as Partial<TrackDto>);
    }
  };

  const handleUploadClick = async (field: 'imageUrl' | 'merchandiseImg') => {
    setImageUploadError(null);
    if (!imageFile) return;
    if (!canUploadImage) {
      setImageUploadError('Upload endpoint not configured. Set VITE_MEDIA_UPLOAD_PATH or VITE_MEDIA_UPLOAD_URL.');
      return;
    }

    try {
      setIsUploadingImage(true);
      const uploadedUrl = await UploadService.uploadImage(imageFile);
      setIsUploadingImage(false);

      setEditingItem({ ...editingItem, [field]: uploadedUrl });
      setImageFile(null);
    } catch (e: any) {
      console.error(e);
      setIsUploadingImage(false);
      setImageUploadError(e?.message || 'Image upload failed.');
    }
  };

  // --- Renderers ---

  const renderTabs = () => (
    <div className="flex space-x-4 mb-8 border-b border-gray-700 pb-2">
      <button onClick={() => setActiveTab('EVENTS')} className={`flex items-center gap-2 pb-2 px-4 ${activeTab === 'EVENTS' ? 'border-b-2 border-mustard-500 text-mustard-500' : 'text-gray-400'}`}><Calendar size={18}/> Events</button>
      <button onClick={() => setActiveTab('MUSIC')} className={`flex items-center gap-2 pb-2 px-4 ${activeTab === 'MUSIC' ? 'border-b-2 border-mustard-500 text-mustard-500' : 'text-gray-400'}`}><Music size={18}/> Music</button>
      <button onClick={() => setActiveTab('MERCH')} className={`flex items-center gap-2 pb-2 px-4 ${activeTab === 'MERCH' ? 'border-b-2 border-mustard-500 text-mustard-500' : 'text-gray-400'}`}><ShoppingBag size={18}/> Merch</button>
    </div>
  );

  const renderEventForm = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input className="input-field" placeholder="Title" value={editingItem.title} onChange={e => setEditingItem({...editingItem, title: e.target.value})} required />
      <input className="input-field" placeholder="Venue" value={editingItem.venueName} onChange={e => setEditingItem({...editingItem, venueName: e.target.value})} required />
      <input className="input-field" placeholder="Location" value={editingItem.location} onChange={e => setEditingItem({...editingItem, location: e.target.value})} required />
      <input type="date" className="input-field" value={editingItem.startDate} onChange={e => setEditingItem({...editingItem, startDate: e.target.value})} required />
      <input className="input-field" placeholder="Ticket Link" value={editingItem.ticketLink} onChange={e => setEditingItem({...editingItem, ticketLink: e.target.value})} />
      <div className="md:col-span-2 space-y-3">
        {editingItem.imageUrl && (
          <img src={editingItem.imageUrl} alt="Event" className="w-full max-h-48 object-cover rounded border border-gray-700" />
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="file"
            accept="image/*"
            className="input-field"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleUploadClick('imageUrl')}
              disabled={!imageFile || isUploadingImage || !canUploadImage}
              className={`flex-1 px-4 py-2 rounded font-bold ${(!imageFile || isUploadingImage || !canUploadImage) ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-mustard-500 text-black hover:bg-mustard-400'}`}
            >
              {isUploadingImage ? 'Uploading…' : 'Upload Image'}
            </button>
            <button
              type="button"
              onClick={() => setImageFile(null)}
              disabled={!imageFile || isUploadingImage}
              className={`px-4 py-2 rounded font-bold ${( !imageFile || isUploadingImage) ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-dark-900 border border-gray-700 text-white hover:border-mustard-500'}`}
            >
              Clear
            </button>
          </div>
        </div>
        <input className="input-field" placeholder="Or paste CDN Image URL" value={editingItem.imageUrl} onChange={e => setEditingItem({...editingItem, imageUrl: e.target.value})} />
        {!canUploadImage && (
          <div className="text-xs text-gray-400">Tip: set VITE_MEDIA_UPLOAD_PATH (or VITE_MEDIA_UPLOAD_URL) to enable file uploads.</div>
        )}
        {imageUploadError && <div className="text-red-500 text-sm">{imageUploadError}</div>}
      </div>
      <select className="input-field bg-dark-800" value={editingItem.status} onChange={e => setEditingItem({...editingItem, status: e.target.value})}>
        {Object.values(EventStatus).map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );

  const renderMerchForm = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input className="input-field" placeholder="Name" value={editingItem.merchandiseName} onChange={e => setEditingItem({...editingItem, merchandiseName: e.target.value})} required />
      <input className="input-field" placeholder="Price (e.g. Ksh 1000)" value={editingItem.merchandisePrice} onChange={e => setEditingItem({...editingItem, merchandisePrice: e.target.value})} required />
      <div className="md:col-span-2 space-y-3">
        {editingItem.merchandiseImg && (
          <img src={editingItem.merchandiseImg} alt="Merch" className="w-full max-h-48 object-cover rounded border border-gray-700" />
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="file"
            accept="image/*"
            className="input-field"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleUploadClick('merchandiseImg')}
              disabled={!imageFile || isUploadingImage || !canUploadImage}
              className={`flex-1 px-4 py-2 rounded font-bold ${(!imageFile || isUploadingImage || !canUploadImage) ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-mustard-500 text-black hover:bg-mustard-400'}`}
            >
              {isUploadingImage ? 'Uploading…' : 'Upload Image'}
            </button>
            <button
              type="button"
              onClick={() => setImageFile(null)}
              disabled={!imageFile || isUploadingImage}
              className={`px-4 py-2 rounded font-bold ${( !imageFile || isUploadingImage) ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-dark-900 border border-gray-700 text-white hover:border-mustard-500'}`}
            >
              Clear
            </button>
          </div>
        </div>
        <input className="input-field" placeholder="Or paste CDN Image URL" value={editingItem.merchandiseImg} onChange={e => setEditingItem({...editingItem, merchandiseImg: e.target.value})} />
        {!canUploadImage && (
          <div className="text-xs text-gray-400">Tip: set VITE_MEDIA_UPLOAD_PATH (or VITE_MEDIA_UPLOAD_URL) to enable file uploads.</div>
        )}
        {imageUploadError && <div className="text-red-500 text-sm">{imageUploadError}</div>}
      </div>
      <textarea className="input-field md:col-span-2" placeholder="Details" value={editingItem.merchandiseDetail} onChange={e => setEditingItem({...editingItem, merchandiseDetail: e.target.value})} />
    </div>
  );

  const renderTrackForm = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input className="input-field" placeholder="Title" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} required />
      <input className="input-field" placeholder="Video ID (optional)" value={editingItem.videoId} onChange={e => setEditingItem({...editingItem, videoId: e.target.value})} />
      <input className="input-field" placeholder="Storage/Stream URL" value={editingItem.storageUrl} onChange={e => setEditingItem({...editingItem, storageUrl: e.target.value})} required />
      <select className="input-field bg-dark-800" value={editingItem.type} onChange={e => setEditingItem({...editingItem, type: e.target.value})}>
        {Object.values(TrackSource).map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-900 text-white p-8 pt-24 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-display font-bold text-mustard-500">Admin Dashboard</h1>
          <button onClick={onClose} className="text-gray-400 hover:text-white flex items-center gap-2">
            <X /> Exit Dashboard
          </button>
        </div>

        {renderTabs()}

        {error && <div className="bg-red-500/20 text-red-500 p-4 mb-4 rounded border border-red-500">{error}</div>}

        {/* --- LIST VIEW --- */}
        {!editingItem && (
          <div className="bg-dark-800 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between mb-6">
              <h2 className="text-2xl font-bold font-display">{activeTab} Management</h2>
              <button onClick={startCreate} className="bg-mustard-500 text-black px-4 py-2 rounded font-bold hover:bg-mustard-400 flex items-center gap-2">
                <Plus size={18} /> Add New
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="p-3">ID</th>
                    <th className="p-3">Name/Title</th>
                    <th className="p-3">Details</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTab === 'EVENTS' && events.map(e => (
                    <tr key={e.id} className="border-b border-gray-700 hover:bg-white/5">
                      <td className="p-3 text-gray-500">#{e.id}</td>
                      <td className="p-3 font-bold">{e.title}</td>
                      <td className="p-3 text-sm text-gray-400">{e.startDate} - {e.location}</td>
                      <td className="p-3 text-right">
                        <button onClick={() => startEdit(e)} className="text-blue-400 hover:text-blue-300 mr-3"><Edit2 size={18}/></button>
                        <button onClick={() => handleDelete(e.id, 'EVENTS')} className="text-red-500 hover:text-red-400"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'MERCH' && merch.map(m => (
                    <tr key={m.merchandiseId} className="border-b border-gray-700 hover:bg-white/5">
                      <td className="p-3 text-gray-500">#{m.merchandiseId}</td>
                      <td className="p-3 font-bold">{m.merchandiseName}</td>
                      <td className="p-3 text-sm text-gray-400">{m.merchandisePrice}</td>
                      <td className="p-3 text-right">
                        <button onClick={() => startEdit(m)} className="text-blue-400 hover:text-blue-300 mr-3"><Edit2 size={18}/></button>
                        <button onClick={() => handleDelete(m.merchandiseId, 'MERCH')} className="text-red-500 hover:text-red-400"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'MUSIC' && tracks.map((t, index) => (
                    <tr key={t.id != null ? `track-${t.id}` : `track-${t.videoId || t.storageUrl || 'idx'}-${index}`} className="border-b border-gray-700 hover:bg-white/5">
                      <td className="p-3 text-gray-500">#{t.id ?? '—'}</td>
                      <td className="p-3 font-bold">{t.title || 'Untitled'}</td>
                      <td className="p-3 text-sm text-gray-400">{t.type}</td>
                      <td className="p-3 text-right">
                        <button
                          disabled={t.id == null}
                          onClick={() => t.id != null && startEdit(t)}
                          className={`mr-3 ${t.id == null ? 'text-gray-600 cursor-not-allowed' : 'text-blue-400 hover:text-blue-300'}`}
                          title={t.id == null ? 'Cannot edit: missing ID from backend' : 'Edit'}
                        >
                          <Edit2 size={18}/>
                        </button>
                        <button
                          disabled={t.id == null}
                          onClick={() => t.id != null && handleDelete(t.id, 'MUSIC')}
                          className={`${t.id == null ? 'text-gray-600 cursor-not-allowed' : 'text-red-500 hover:text-red-400'}`}
                          title={t.id == null ? 'Cannot delete: missing ID from backend' : 'Delete'}
                        >
                          <Trash2 size={18}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- EDIT FORM --- */}
        {editingItem && (
          <div className="bg-dark-800 rounded-lg p-6 border border-gray-700 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold font-display mb-6">{isCreating ? 'Create' : 'Edit'} {activeTab === 'MERCH' ? 'Item' : activeTab.slice(0, -1)}</h2>
            <form onSubmit={handleSave} className="space-y-6">
              {activeTab === 'EVENTS' && renderEventForm()}
              {activeTab === 'MERCH' && renderMerchForm()}
              {activeTab === 'MUSIC' && renderTrackForm()}
              
              <div className="flex justify-end gap-4 pt-4 border-t border-gray-700">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-gray-300 hover:text-white">Cancel</button>
                <button type="submit" className="bg-mustard-500 text-black px-6 py-2 rounded font-bold hover:bg-mustard-400 flex items-center gap-2">
                  <Save size={18} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
      <style>{`
        .input-field {
          width: 100%;
          background: #121212;
          border: 1px solid #333;
          color: white;
          padding: 0.75rem;
          border-radius: 0.375rem;
        }
        .input-field:focus {
          border-color: #E1AD01;
          outline: none;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
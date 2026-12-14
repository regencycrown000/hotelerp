import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useActiveProperty, usePms } from '../../../store/pmsStore';

export default function Amenities() {
  const { property, propertyId } = useActiveProperty();
  const [properties, setProperties] = usePms('properties');
  const [roomTypes] = usePms('roomTypes');
  const [hotelAmenities, setHotelAmenities] = useState('');
  const [allRoomsAmenities, setAllRoomsAmenities] = useState('');
  const [categoryAmenities, setCategoryAmenities] = useState({});
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    const am = property?.amenities || {};
    setHotelAmenities(am.hotelAmenities || '');
    setAllRoomsAmenities(am.allRooms || '');
    setCategoryAmenities(am.categories || {});
  }, [propertyId, property?.id]);

  const persist = (nextAmenities, label) => {
    setProperties(
      properties.map((p) => (p.id === propertyId ? { ...p, amenities: nextAmenities } : p))
    );
    setSavedMsg(`${label} saved for ${property?.name}`);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Amenities</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure property and room-specific facilities for <span className="font-bold text-[#000082]">{property?.name}</span>.
          </p>
        </div>
        {savedMsg && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" /> {savedMsg}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hotel Amenities</h2>
        </div>
        <div className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-medium text-slate-700 sm:w-32 sm:text-right">Amenities</label>
          <input
            type="text"
            value={hotelAmenities}
            onChange={(e) => setHotelAmenities(e.target.value)}
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
            placeholder="e.g. Free WiFi, Parking, 24x7 Reception"
          />
          <button
            type="button"
            onClick={() => persist({ hotelAmenities, allRooms: allRoomsAmenities, categories: categoryAmenities }, 'Hotel amenities')}
            className="px-6 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors"
          >
            Submit
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Room Amenities</h2>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-bold text-slate-900 sm:w-48 sm:text-right">For All Rooms</label>
            <input
              type="text"
              value={allRoomsAmenities}
              onChange={(e) => setAllRoomsAmenities(e.target.value)}
              className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
              placeholder="e.g. AC, TV, Hot Water, WiFi"
            />
            <button
              type="button"
              onClick={() => persist({ hotelAmenities, allRooms: allRoomsAmenities, categories: categoryAmenities }, 'All-room amenities')}
              className="px-6 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors"
            >
              Submit
            </button>
          </div>

          {roomTypes.map((rt) => (
            <div key={rt.id} className="flex flex-col sm:flex-row sm:items-center gap-4 pt-3 border-t border-slate-100">
              <label className="text-sm font-medium text-slate-700 sm:w-48 sm:text-right">{rt.categoryName}</label>
              <input
                type="text"
                value={categoryAmenities[rt.id] || ''}
                onChange={(e) => setCategoryAmenities({ ...categoryAmenities, [rt.id]: e.target.value })}
                className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
                placeholder={`Amenities specific to ${rt.categoryName}`}
              />
              <button
                type="button"
                onClick={() => persist({ hotelAmenities, allRooms: allRoomsAmenities, categories: categoryAmenities }, `${rt.categoryName} amenities`)}
                className="px-6 py-2 bg-slate-800 text-white rounded text-sm font-bold hover:bg-slate-900 transition-colors"
              >
                Save
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

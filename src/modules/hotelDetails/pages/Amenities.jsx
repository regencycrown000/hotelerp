import { useState, useEffect } from 'react';
import { Loader2, Check } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function Amenities() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        setIsLoading(true);
        const fetchedData = await hotelDetailsService.getAmenities();
        setData(fetchedData);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAmenities();
  }, []);

  const handleUpdate = async (type, value, categoryId = null) => {
    const submitId = categoryId ? `cat-${categoryId}` : type;
    setUpdatingId(submitId);
    
    try {
      await hotelDetailsService.updateAmenity({ type, value, categoryId });
      // Temporary success indication could be added here
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCategoryChange = (index, value) => {
    const newData = { ...data };
    newData.roomAmenities.categories[index].amenities = value;
    setData(newData);
  };

  if (isLoading) {
    return <div className="flex justify-center p-24 text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Amenities</h1>
        <p className="text-sm text-slate-500 mt-1">Configure global property features and room-specific facilities.</p>
      </div>

      {/* HOTEL AMENITIES */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hotel Amenities</h2>
        </div>
        <div className="p-6 flex items-center gap-4">
          <label className="text-sm font-medium text-slate-700 w-32 text-right">Amenities</label>
          <input 
            type="text"
            value={data.hotelAmenities}
            onChange={(e) => setData({...data, hotelAmenities: e.target.value})}
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500 transition-colors"
            placeholder="e.g. Free WiFi, Swimming Pool, Gym"
          />
          <button 
            onClick={() => handleUpdate('hotel', data.hotelAmenities)}
            disabled={updatingId === 'hotel'}
            className="px-6 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors disabled:opacity-50 min-w-[100px] flex justify-center items-center"
          >
            {updatingId === 'hotel' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
          </button>
        </div>
      </div>

      {/* ROOM AMENITIES */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Room Amenities</h2>
        </div>
        <div className="p-6 space-y-6">
          
          {/* All Rooms */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-bold text-slate-900 w-48 text-right">For All Rooms</label>
            <input 
              type="text"
              value={data.roomAmenities.allRooms}
              onChange={(e) => setData({
                ...data, 
                roomAmenities: {...data.roomAmenities, allRooms: e.target.value}
              })}
              className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 transition-colors"
            />
            <button 
              onClick={() => handleUpdate('allRooms', data.roomAmenities.allRooms)}
              disabled={updatingId === 'allRooms'}
              className="px-6 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors disabled:opacity-50 min-w-[100px] flex justify-center items-center"
            >
              {updatingId === 'allRooms' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
            </button>
          </div>

          <div className="border-b border-dashed border-slate-300"></div>

          {/* Specific Categories */}
          {data.roomAmenities.categories.map((cat, index) => (
            <div key={cat.id} className="space-y-6">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-slate-600 w-48 text-right truncate" title={cat.name}>
                  {cat.name}
                </label>
                <input 
                  type="text"
                  value={cat.amenities}
                  onChange={(e) => handleCategoryChange(index, e.target.value)}
                  className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 transition-colors"
                />
                <button 
                  onClick={() => handleUpdate('category', cat.amenities, cat.id)}
                  disabled={updatingId === `cat-${cat.id}`}
                  className="px-6 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors disabled:opacity-50 min-w-[100px] flex justify-center items-center"
                >
                  {updatingId === `cat-${cat.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
                </button>
              </div>
              {index < data.roomAmenities.categories.length - 1 && (
                <div className="border-b border-dashed border-slate-300"></div>
              )}
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}

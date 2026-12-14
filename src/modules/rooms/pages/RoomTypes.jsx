import { Plus, Edit2, Trash2, Users } from 'lucide-react';
import { roomsMockData } from '../../../mock/roomsData';

export default function RoomTypes() {
  const { roomTypes } = roomsMockData;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room Types</h1>
          <p className="text-sm text-slate-500 mt-1">Manage categories, pricing, and amenities.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-medium text-white hover:bg-brand-700 shadow-sm transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Add Room Type
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {roomTypes.map((type) => (
          <div key={type.id} className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{type.name}</h3>
                <p className="text-sm text-brand-600 font-medium mt-1">${type.basePrice} / night</p>
              </div>
              <div className="flex space-x-2">
                <button className="p-1.5 text-slate-400 hover:text-brand-600 transition-colors rounded-md hover:bg-slate-50">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-red-600 transition-colors rounded-md hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <p className="text-sm text-slate-600 flex-1">{type.description}</p>
              
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center text-sm text-slate-500 mb-3">
                  <Users className="w-4 h-4 mr-2" />
                  Up to {type.capacity} Guests • {type.count} Rooms Total
                </div>
                <div className="flex flex-wrap gap-2">
                  {type.amenities.map((amenity, i) => (
                    <span key={i} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

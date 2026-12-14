import { useState } from 'react';
import { Plus } from 'lucide-react';
import CategoryTable from '../components/CategoryTable';
import RoomCategoryModal from '../components/RoomCategoryModal';

export default function RoomTypes() {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room Types</h1>
          <p className="text-sm text-slate-500 mt-1">Master room categories. Every other page (rates, availability, room chart, reservations) uses this list.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-900">
          <Plus className="w-4 h-4 mr-2" /> Create New Type
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[320px]">
        <CategoryTable onCreate={() => setShowCreate(true)} />
      </div>

      {showCreate && <RoomCategoryModal mode="create" onClose={() => setShowCreate(false)} />}
    </div>
  );
}

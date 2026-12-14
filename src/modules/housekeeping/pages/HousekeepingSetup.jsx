import { useState, useEffect } from 'react';
import { Loader2, GripVertical, Search, ArrowRight, X } from 'lucide-react';
import { usePms } from '../../../store/pmsStore';

const DEFAULT_MASTER = [
  { id: 'HK-1', name: 'Change Bed Linen & Pillowcases' },
  { id: 'HK-2', name: 'Sanitize Bathroom & Toiletries' },
  { id: 'HK-3', name: 'Vacuum & Mop Floor' },
  { id: 'HK-4', name: 'Refill Minibar & Water Bottles' },
  { id: 'HK-5', name: 'Check AC, TV & Lighting' },
];

export default function HousekeepingSetup() {
  const [roomTypes, setRoomTypes] = usePms('roomTypes');
  const [masterList] = useState(DEFAULT_MASTER);
  const [roomMappings, setRoomMappings] = useState([]);
  const isLoading = false;
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setRoomMappings(
      roomTypes.map((rt) => ({
        categoryId: rt.id,
        categoryName: rt.categoryName,
        assignedItems: Array.isArray(rt.hkChecklist) ? rt.hkChecklist : [],
      }))
    );
  }, [roomTypes]);

  // Drag and Drop Handlers
  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e, categoryId) => {
    e.preventDefault();
    try {
      const itemData = JSON.parse(e.dataTransfer.getData('application/json'));
      
      setRoomMappings(prev => prev.map(cat => {
        if (cat.categoryId === categoryId) {
          // Prevent duplicates in the same category
          if (cat.assignedItems.find(i => i.id === itemData.id)) return cat;
          return { ...cat, assignedItems: [...cat.assignedItems, itemData] };
        }
        return cat;
      }));
    } catch (err) {
      console.error("Drop error", err);
    }
  };

  const removeAssignedItem = (categoryId, itemId) => {
    setRoomMappings(prev => prev.map(cat => {
      if (cat.categoryId === categoryId) {
        return { ...cat, assignedItems: cat.assignedItems.filter(i => i.id !== itemId) };
      }
      return cat;
    }));
  };

  const handleSave = () => {
    setIsSaving(true);
    const byId = new Map(roomMappings.map((m) => [m.categoryId, m.assignedItems]));
    setRoomTypes((prev) => prev.map((rt) => (byId.has(rt.id) ? { ...rt, hkChecklist: byId.get(rt.id) } : rt)));
    setIsSaving(false);
    alert('Housekeeping checklists saved for this hotel.');
  };

  const filteredMasterList = masterList.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <div className="p-24 flex justify-center text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Housekeeping Setup (1/2)</h1>
        <p className="text-sm text-slate-500 mt-1">Drag and drop checklist items to configure room-specific cleaning standards.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* LEFT COLUMN: Master Checklist */}
        <div className="w-full lg:w-1/3 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden sticky top-6">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Check List Items</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search/Add Check List Item" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-sm focus:ring-brand-500 focus:border-brand-500 outline-none transition-colors"
              />
            </div>
          </div>
          
          <div className="p-4 h-[500px] overflow-y-auto space-y-2 no-scrollbar">
            {filteredMasterList.map(item => (
              <div 
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                className="flex items-center p-3 bg-white border border-slate-200 rounded cursor-grab active:cursor-grabbing hover:border-brand-400 hover:shadow-sm transition-all"
              >
                <GripVertical className="w-4 h-4 text-slate-400 mr-3 shrink-0" />
                <span className="text-sm font-medium text-slate-700">{item.name}</span>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="w-full flex items-center justify-center px-4 py-2.5 bg-[#8CC63F] text-white rounded font-bold hover:bg-[#7ab034] transition-colors disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Proceed To Next Step'}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Room Drop Zones */}
        <div className="w-full lg:w-2/3 space-y-6">
          {roomMappings.map(category => (
            <div key={category.categoryId} className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-3 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-bold text-slate-700 uppercase">{category.categoryName}</h3>
              </div>
              
              <div 
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, category.categoryId)}
                className="p-4 min-h-[120px] bg-slate-50/50"
              >
                {category.assignedItems.length === 0 ? (
                  <div className="h-full w-full border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-400 text-sm font-bold tracking-wide min-h-[100px]">
                    DROP SELECTED CHECK LIST ITEM HERE
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {category.assignedItems.map(item => (
                      <div key={item.id} className="flex items-center pl-3 pr-1 py-1.5 bg-brand-50 border border-brand-200 text-brand-800 rounded-full text-sm font-medium">
                        {item.name}
                        <button 
                          onClick={() => removeAssignedItem(category.categoryId, item.id)}
                          className="ml-2 p-1 hover:bg-brand-200 rounded-full transition-colors text-brand-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

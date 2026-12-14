import { useState, useEffect } from 'react';
import { Loader2, Info, PlusCircle, Image as ImageIcon } from 'lucide-react';
import { rateManagementService } from '../../../services/rateManagementService';

export default function AddOnServices() {
  const [addOns, setAddOns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    cost: '',
    quantity: '',
    tax: '',
    description: '',
    image: null
  });

  useEffect(() => {
    const fetchAddOns = async () => {
      try {
        setIsLoading(true);
        const data = await rateManagementService.getAddOns();
        setAddOns(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAddOns();
  }, []);

  const handleFileChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // We pass the raw object here. If sending a file to the PHP backend, 
      // you will eventually update the service to use FormData.
      await rateManagementService.createAddOn(formData);
      alert('Add-On successfully created!');
      setFormData({ name: '', cost: '', quantity: '', tax: '', description: '', image: null });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add On Services</h1>
        <p className="text-sm text-slate-500 mt-1">Create extra services and amenities to attach to reservations.</p>
      </div>

      <div className="space-y-8">
        
        {/* ADD ON FORM */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
              <PlusCircle className="w-4 h-4 mr-2 text-slate-500" />
              ADD ONS OF
            </h2>
          </div>
          
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                
                {/* Left Column */}
                <div className="space-y-4">
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm font-medium text-slate-700">Add-Ons Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-2/3 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm font-medium text-slate-700">Add-Ons Cost</label>
                    <input 
                      type="number" 
                      required
                      value={formData.cost}
                      onChange={(e) => setFormData({...formData, cost: e.target.value})}
                      className="w-2/3 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm font-medium text-slate-700">Image Upload</label>
                    <div className="w-2/3">
                      <input 
                        type="file" 
                        onChange={handleFileChange}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 border border-slate-300 rounded"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm font-medium text-slate-700">Quantity</label>
                    <input 
                      type="number" 
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                      className="w-2/3 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm font-medium text-slate-700">Add-Ons Tax</label>
                    <input 
                      type="number" 
                      value={formData.tax}
                      onChange={(e) => setFormData({...formData, tax: e.target.value})}
                      className="w-2/3 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex items-start">
                    <label className="w-1/3 text-sm font-medium text-slate-700 pt-2">Description</label>
                    <textarea 
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-2/3 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex justify-center items-center px-6 py-2 bg-sky-400 text-white rounded text-sm font-bold hover:bg-sky-500 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Add-Ons'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ADDED ADD ONS LIST */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              ADDONS ADDED IN SYSTEM
            </h2>
          </div>
          
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 text-brand-600 animate-spin" /></div>
            ) : addOns.length === 0 ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-700 p-4 rounded text-sm flex items-center">
                <Info className="w-4 h-4 mr-2" /> No Record added in system
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Cost</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Quantity</th>
                      <th className="px-6 py-3 text-right text-xs font-bold text-slate-700">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {/* Render active Add-ons here later */}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

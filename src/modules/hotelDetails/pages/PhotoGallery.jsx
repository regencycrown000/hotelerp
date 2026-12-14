import { useState, useEffect } from 'react';
import { Loader2, UploadCloud, XCircle, Image as ImageIcon } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function PhotoGallery() {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        setIsLoading(true);
        const data = await hotelDetailsService.getPhotos();
        setPhotos(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPhotos();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Frontend validation mimicking your screenshot's rules
      if (file.size > 500 * 1024) {
        alert("Image size should not be more than 500KB.");
        e.target.value = null; // reset
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return alert("Please select a file first.");

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', selectedFile);
      
      await hotelDetailsService.uploadPhoto(formData);
      alert('Photo uploaded successfully!');
      setSelectedFile(null);
      // In a real app, you would re-fetch the photos here to show the new one
    } catch (err) {
      alert(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = (id) => {
    if(window.confirm("Are you sure you want to delete this photo?")) {
      // Optimistic delete
      setPhotos(prev => prev.filter(p => p.id !== id));
      // You would call an API delete endpoint here
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Photo Gallery</h1>
        <p className="text-sm text-slate-500 mt-1">Manage and categorize your property's visual assets.</p>
      </div>

      {/* UPLOAD SECTION */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Photo Gallery Upload</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleUpload} className="space-y-4 max-w-3xl">
            <div className="flex items-center border border-slate-300 rounded overflow-hidden bg-slate-50">
              <input 
                type="file" 
                accept=".jpg,.jpeg,.gif,.png"
                onChange={handleFileChange}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:border-r file:border-slate-300 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
              />
            </div>
            <p className="text-xs text-slate-500">
              Image size should not be more than 500KB. We accept jpg, jpeg, gif and png file only. Only 16 Photos can be added in system.
            </p>
            <button 
              type="submit"
              disabled={isUploading || !selectedFile}
              className="flex items-center px-6 py-2 bg-teal-500 text-white rounded text-sm font-bold hover:bg-teal-600 transition-colors disabled:opacity-50 shadow-sm"
            >
              {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2" />} 
              Upload Photo
            </button>
          </form>
        </div>
      </div>

      {/* GALLERY GRID */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Uploaded Images</h2>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center p-24 text-teal-500"><Loader2 className="w-10 h-10 animate-spin" /></div>
        ) : photos.length === 0 ? (
          <div className="p-24 text-center">
            <ImageIcon className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm">No photos uploaded yet.</p>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {photos.map(photo => (
              <div key={photo.id} className="group relative border border-slate-200 rounded-lg p-3 bg-white shadow-sm hover:shadow-md transition-all">
                
                {/* Delete Badge */}
                <button 
                  onClick={() => handleDelete(photo.id)}
                  className="absolute -top-2 -left-2 bg-black text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors z-10"
                >
                  <XCircle className="w-4 h-4" />
                </button>

                {/* Image Container */}
                <div className="aspect-[4/3] rounded bg-slate-100 overflow-hidden mb-3 border border-slate-100">
                  <img src={photo.url} alt="Hotel visual" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>

                {/* Category Dropdown */}
                <select 
                  defaultValue={photo.category}
                  className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm focus:ring-teal-500 focus:border-teal-500 text-slate-700 bg-slate-50"
                >
                  <option>Hotel Image</option>
                  <option>Deluxe Room</option>
                  <option>Suite Room</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

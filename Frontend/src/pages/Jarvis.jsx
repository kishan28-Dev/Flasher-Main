// File: src/pages/Jarvis.jsx

import { Upload, Sparkles } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom'; // Import Link
import api from '../api';

const Jarvis = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(''); // Can be 'auth', or a string message

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error("File is too large. Please upload an image under 5MB.");
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setAnalysis(null); // Reset analysis on new file upload
      setError('');
    }
  };

  const handleAnalyzeClick = async () => {
    if (!file) {
      toast.error("Please select a photo to analyze.");
      return;
    }

    setLoading(true);
    setError('');
    const toastId = toast.loading("JARVIS is analyzing your profile...");

    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = await api.post('/jarvis/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      if (response.data.success) {
        setAnalysis(response.data.data);
        toast.success("Analysis complete!", { id: toastId });
      } else {
        throw new Error(response.data.message || "Analysis failed.");
      }

    } catch (err) {
      // --- THIS IS THE KEY CHANGE ---
      if (err.response?.status === 401) {
        // If it's an authentication error, set a special error state
        setError('auth');
        toast.error("Authentication required.", { id: toastId });
      } else {
        // For all other errors, show the generic message
        const errorMessage = err.response?.data?.message || "An error occurred during analysis.";
        setError(errorMessage);
        toast.error(errorMessage, { id: toastId });
      }
      // --- END OF CHANGE ---
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
      <div className="container mx-auto text-center">
        <Sparkles className="mx-auto text-brand-accent h-16 w-16 mb-4" />
        <h1 className="text-5xl md:text-7xl font-primary tracking-widest uppercase">JARVIS</h1>
        <p className="text-gray-400 mt-2 max-w-2xl mx-auto">Your personal AI stylist. Upload a well-lit photo, and I'll detect your skin tone to recommend the perfect color combinations and outfits for you.</p>

        <div className="mt-12 max-w-xl mx-auto p-8 border-2 border-dashed border-gray-700 rounded-lg">
          {/* --- NEW: Authentication Error UI --- */}
          {error === 'auth' && !loading && (
             <div className="text-center text-white p-6 rounded-lg animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-4">AUTHENTICATION REQUIRED</h3>
                <p className="text-gray-400 mb-6">Please log in to use the JARVIS AI stylist.</p>
                <Link to="/login" className="bg-brand-accent text-white font-bold py-3 px-8 rounded-md hover:bg-opacity-80 transition-all">
                    Go to Login Page
                </Link>
             </div>
          )}

          {/* --- MODIFIED: Generic Error UI --- */}
          {error && error !== 'auth' && !loading && (
             <div className="text-red-400 bg-red-900/50 p-4 rounded-md">
                <h3 className="font-bold">Analysis Failed</h3>
                <p>{error}</p>
             </div>
          )}
          
          {/* ... (rest of the component's JSX for upload, loading, and results) */}
           {!error && !loading && !analysis && (
            <div className="flex flex-col items-center">
              <input type="file" id="photo-upload" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
              <label htmlFor="photo-upload" className="cursor-pointer flex flex-col items-center">
                {preview ? (
                  <img src={preview} alt="Preview" className="w-48 h-48 object-cover rounded-lg mb-4 border-2 border-gray-600" />
                ) : (
                  <Upload className="h-12 w-12 text-gray-500 mb-4" />
                )}
                <p className="mb-4 text-gray-400">{file ? file.name : 'Drag & drop or click to upload'}</p>
              </label>
              <button onClick={handleAnalyzeClick} disabled={!file} className="bg-brand-accent text-white font-bold py-3 px-8 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                Analyze Photo
              </button>
            </div>
          )}
          
          {loading && (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
              <p className="mt-4 text-lg">Analyzing your profile...</p>
            </div>
          )}
          
          {analysis && !loading && !error && (
             <div className="text-left animate-fade-in-up">
                <h2 className="text-2xl font-bold mb-4">Analysis Complete:</h2>
                <div className="bg-gray-900 p-4 rounded-lg flex items-center space-x-4">
                    <div style={{ backgroundColor: analysis.skinTone.hex }} className="w-12 h-12 rounded-full border-2 border-gray-500"></div>
                    <div>
                        <p className="text-gray-400">Detected Skin Tone:</p>
                        <p className="text-xl font-bold">{analysis.skinTone.name}</p>
                    </div>
                </div>
                <h3 className="text-xl font-bold mt-8 mb-4">Recommended Colors:</h3>
                <div className="grid grid-cols-2 gap-4">
                    {analysis.recommendedColors.map(color => (
                        <div key={color.name} className="flex items-center space-x-3 bg-gray-800 p-3 rounded-md">
                            <div style={{ backgroundColor: color.hex }} className="w-8 h-8 rounded-sm border border-gray-600"></div>
                            <span>{color.name}</span>
                        </div>
                    ))}
                </div>
                 <button onClick={() => { setFile(null); setPreview(null); setAnalysis(null); }} className="w-full mt-8 text-brand-accent hover:underline">
                    Analyze Another Photo
                 </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Jarvis;
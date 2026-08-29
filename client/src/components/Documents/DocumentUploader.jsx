import React, { useState, useRef } from 'react';
import { Upload, FileUp, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { CATEGORIES, DEPARTMENTS } from '../../utils/constants';
import { useDocumentStore } from '../../store/documentStore';
import Button from '../UI/Button';

const DocumentUploader = ({ onSuccess }) => {
  const { uploadDocument, isUploading, uploadProgress } = useDocumentStore();
  const fileInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Admissions');
  const [department, setDepartment] = useState('All');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [version, setVersion] = useState('1.0');
  const [error, setError] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelected = (file) => {
    const validExtensions = ['pdf', 'docx', 'txt', 'md'];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!validExtensions.includes(ext)) {
      setError(`Invalid file format .${ext}. Please select a PDF, DOCX, TXT, or Markdown file.`);
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('File exceeds maximum size of 20MB.');
      return;
    }

    setError(null);
    setSelectedFile(file);
    if (!name) {
      // Auto fill title without extension
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      setName(baseName.replace(/[_-]/g, ' '));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a college document to upload');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('name', name || selectedFile.name);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('department', department);
    formData.append('academicYear', academicYear);
    formData.append('version', version);

    try {
      await uploadDocument(formData);
      setSelectedFile(null);
      setName('');
      setDescription('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Drag & Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-primary-500 bg-primary-500/10 scale-[1.01]'
            : selectedFile
            ? 'border-emerald-500/50 bg-emerald-500/5'
            : 'border-slate-700 hover:border-slate-600 bg-slate-900/40'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
        />

        {selectedFile ? (
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
              <CheckCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-white">{selectedFile.name}</p>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <span className="text-[11px] text-primary-400 mt-2 hover:underline">Click to change file</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center mb-2">
              <FileUp className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              Drag & drop document here, or <span className="text-primary-400 underline">browse</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supported formats: PDF, DOCX, TXT, Markdown (Max 20MB)
            </p>
          </div>
        )}
      </div>

      {/* Upload progress bar */}
      {isUploading && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Uploading & Queueing Ingestion...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-accent-cyan transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Document Metadata Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Document Title *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Academic Calendar 2026"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
          >
            {CATEGORIES.filter(c => c !== 'All').map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Department
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Academic Year
            </label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Version
            </label>
            <input
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1">
          Description (Optional)
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of the document contents..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          isLoading={isUploading}
          disabled={!selectedFile || isUploading}
          icon={Upload}
          variant="primary"
          className="w-full sm:w-auto"
        >
          Ingest & Process Document
        </Button>
      </div>
    </form>
  );
};

export default DocumentUploader;

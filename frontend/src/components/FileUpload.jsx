import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { UploadCloud, FileJson, AlertCircle } from 'lucide-react';

export default function FileUpload({ onDataParsed, isLoading }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);

  const processData = (data, filename) => {
    // Basic validation
    if (!data || data.length === 0) {
      setError("Le fichier est vide ou le format est invalide.");
      return;
    }
    setError(null);
    onDataParsed(data, filename);
  };

  const handleFile = (file) => {
    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => processData(results.data, file.name),
        error: (err) => setError(err.message)
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(firstSheet);
          processData(json, file.name);
        } catch (err) {
          setError("Le parsing du fichier Excel a échoué.");
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === 'json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target.result);
          processData(Array.isArray(json) ? json : [json], file.name);
        } catch (err) {
          setError("Format JSON invalide.");
        }
      };
      reader.readAsText(file);
    } else {
      setError("Format de fichier non supporté. Veuillez importer un fichier CSV, Excel ou JSON.");
    }
  };

  const preventDefaults = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    preventDefaults(e);
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handlePaste = (e) => {
    try {
      const pastedText = e.clipboardData.getData('text');
      if (pastedText.trim().startsWith('[') || pastedText.trim().startsWith('{')) {
        const json = JSON.parse(pastedText);
        processData(Array.isArray(json) ? json : [json], "pasted_data.json");
      } else {
        // Assume CSV string
        Papa.parse(pastedText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => processData(results.data, "pasted_data.csv"),
        });
      }
    } catch(err) {
      setError("Impossible d'analyser le contenu collé.");
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', position: 'relative' }} onPaste={handlePaste}>
      <h2 style={{ marginBottom: '16px' }}>Importer les données</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
        Importez un fichier (.csv, .xlsx, .json) ou collez vos données directement ici.
      </p>

      {error && (
         <div style={{ color: 'var(--danger)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
           <AlertCircle size={16} /> {error}
         </div>
      )}

      <div 
        className={`upload-zone ${isDragging ? 'active' : ''}`}
        onDragEnter={(e) => { preventDefaults(e); setIsDragging(true); }}
        onDragLeave={(e) => { preventDefaults(e); setIsDragging(false); }}
        onDragOver={preventDefaults}
        onDrop={handleDrop}
      >
        <UploadCloud />
        <h3>Glissez et déposez votre jeu de données ici</h3>
        <p>ou cliquez pour parcourir vos fichiers</p>
        <input 
          type="file" 
          accept=".csv, .xlsx, .xls, .json" 
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
          onChange={(e) => {
            if (e.target.files.length > 0) handleFile(e.target.files[0]);
          }}
          disabled={isLoading}
        />
      </div>
      
      {isLoading && (
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <div className="spinner"></div>
          <p>L'IA analyse votre jeu de données...</p>
        </div>
      )}
    </div>
  );
}

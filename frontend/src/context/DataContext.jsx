import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../config';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const [activeDataset, setActiveDataset] = useState(null);
  const [savedDatasets, setSavedDatasets] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Auth bootstrapping
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("currentUser");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(savedUser);
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    // Load last active dataset from localStorage on startup
    const lastDataset = localStorage.getItem("activeDataset");
    if (lastDataset) {
      try {
        setActiveDataset(JSON.parse(lastDataset));
      } catch (err) {}
    }
    
    // Fetch all saved datasets from backend
    if (savedToken) {
        fetchSavedDatasets();
    }
  }, []);

  const fetchSavedDatasets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/datasets`);
      setSavedDatasets(res.data);
    } catch (err) {
      console.error("Failed to fetch saved datasets", err);
    }
  };

  useEffect(() => {
    if (activeDataset) {
      localStorage.setItem("activeDataset", JSON.stringify(activeDataset));
    }
  }, [activeDataset]);

  const loadDataset = async (datasetId) => {
    try {
      const res = await axios.get(`${API_BASE}/api/datasets/${datasetId}`);
      const data = res.data;
      const loadedContext = {
        fileName: data.name,
        analysisResult: {
          stats: data.stats,      
          insights: data.insights,
          conversationId: `historical_${datasetId}`, 
          backendCharts: data.charts
        },
        rawData: data.records
      };
      setActiveDataset(loadedContext);
    } catch (err) {
      console.error("Failed to load generic dataset context: ", err);
    }
  };

  const clearData = () => {
    setActiveDataset(null);
    localStorage.removeItem("activeDataset");
  };

  const login = (user, jwtToken) => {
    setCurrentUser(user);
    setToken(jwtToken);
    localStorage.setItem("currentUser", user);
    localStorage.setItem("token", jwtToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
    fetchSavedDatasets(); // Fetch data when someone newly logs in
  };
  
  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    delete axios.defaults.headers.common['Authorization'];
    clearData();
  };

  const openUploadModal = () => setUploadModalOpen(true);
  const closeUploadModal = () => setUploadModalOpen(false);

  return (
    <DataContext.Provider value={{
      activeDataset, setActiveDataset,
      savedDatasets, setSavedDatasets, fetchSavedDatasets,
      comparison, setComparison,
      loadDataset, clearData,
      uploadModalOpen, openUploadModal, closeUploadModal,
      currentUser, token, login, logout
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

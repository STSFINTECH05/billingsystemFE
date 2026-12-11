import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from './AuthContext';

export const WarehouseContext = createContext();

export const WarehouseProvider = ({ children }) => {
  const [allWarehouses, setAllWarehouses] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [activeWarehouse, setActiveWarehouse] = useState(null);

  const { user } = useContext(AuthContext) || {};

  useEffect(() => {
    if (user) {
      fetchWarehouses();
    } else {
      setAllWarehouses([]);
      setWarehouses([]);
      setActiveWarehouse(null);
    }
  }, [user]);

  const fetchWarehouses = async () => {
    try {
      const { data } = await api.get('/warehouses');
      setAllWarehouses(data);

      let filtered = data;
      // If staff is restricted to a warehouse
      if (user && user.role !== 'ADMIN' && user.warehouse_id) {
        filtered = data.filter(w => w.id === user.warehouse_id);
      }

      setWarehouses(filtered);
      if (filtered.length > 0) {
        setActiveWarehouse(prev => (prev && filtered.some(w => w.id === prev.id)) ? prev : filtered[0]);
      } else {
        setActiveWarehouse(null);
      }
    } catch (err) {
      console.error('Error fetching warehouses:', err);
    }
  };

  const changeWarehouse = (id) => {
    const wh = warehouses.find(w => w.id === parseInt(id));
    if (wh) setActiveWarehouse(wh);
  };

  return (
    <WarehouseContext.Provider value={{ warehouses, activeWarehouse, changeWarehouse, fetchWarehouses }}>
      {children}
    </WarehouseContext.Provider>
  );
};
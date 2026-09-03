import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Package, CheckCircle, Navigation, ShieldCheck, DollarSign } from 'lucide-react';
import { api } from '../services/api';

export default function TransporterView({ t, language }) {
  const [availableLoads, setAvailableLoads] = useState([]);
  const [myTrips, setMyTrips] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loads = await api.getAvailableLoads();
    setAvailableLoads(loads);

    const trips = await api.getMyTrips(4);
    setMyTrips(trips);
  };

  const handleClaimLoad = async (orderId) => {
    await api.acceptLoad(orderId, 4);
    alert("Trip accepted! You are assigned to transport this shipment.");
    loadData();
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    await api.updateTripStatus(orderId, newStatus);
    alert(`Trip milestone updated: ${newStatus}`);
    loadData();
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Transporter Profile & Vehicle Info */}
      <div className="glass-panel" style={{ padding: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Sanjay Shinde (Shinde Roadlines)</h2>
            <span className="badge-green"><ShieldCheck size={14} /> Commercial Carrier Verified</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
            Vehicle: <strong>MH-12-AB-5678</strong> (Mini Truck 1.5 Ton) • Hadapsar, Pune • Completed Trips: 34
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ background: '#0d1625', padding: '10px 16px', borderRadius: '10px', textAlign: 'center', border: '1px solid #1e3150' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Freight Earnings</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>₹48,600</div>
          </div>
        </div>
      </div>

      {/* 2. Available Freight Load Board */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={20} color="#10b981" />
            <span>{t.transporter.availableLoads}</span>
          </h3>
          <span className="badge-blue">Live Logistics Pool</span>
        </div>

        {availableLoads.length === 0 ? (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>
            All current orders have assigned transporters. New loads appear automatically as farmers and buyers confirm deals.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '16px' }}>
            {availableLoads.map((load) => (
              <div key={load.order_id} className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
                      Order #{load.order_id}: {load.quantity_kg} KG {load.crop_name}
                    </h4>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '6px' }}>
                      📍 <strong>Pickup:</strong> {load.pickup_location}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '2px' }}>
                      🏁 <strong>Drop:</strong> {load.drop_location}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>
                      ₹{load.freight_fare}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{load.distance_km} KM</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button className="btn-primary" onClick={() => handleClaimLoad(load.order_id)}>
                    <Truck size={16} /> {t.transporter.acceptTrip}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. My Active Shipments & Step-by-Step Status Progression */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
          🚚 {t.transporter.myTrips}
        </h3>

        {myTrips.length === 0 ? (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '20px' }}>
            No active shipments currently. Claim loads above to start trips.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {myTrips.map((trip) => (
              <div key={trip.trip_id} className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                      Trip #{trip.trip_id} (Order #{trip.order_id}): {trip.quantity_kg} KG {trip.crop_name}
                    </h4>
                    <div style={{ fontSize: '0.88rem', color: '#cbd5e1', marginTop: '6px' }}>
                      From <strong>{trip.pickup_address}</strong> ➔ <strong>{trip.drop_address}</strong>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700, marginTop: '4px' }}>
                      Freight Fare: ₹{trip.freight_fare} • Distance: {trip.distance_km} KM
                    </div>
                  </div>

                  <span className="badge-green">
                    Current: {trip.current_status}
                  </span>
                </div>

                {/* Milestone Progression Buttons */}
                <div style={{ marginTop: '16px', borderTop: '1px solid #1e293b', paddingTop: '14px' }}>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>
                    Advance Shipment Milestone:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {[
                      { status: 'PICKED_UP', label: '1. Picked Up from Farm' },
                      { status: 'IN_TRANSIT', label: '2. In Transit on Highway' },
                      { status: 'ARRIVED', label: '3. Arrived at Mandi/Hub' },
                      { status: 'DELIVERED', label: '4. Delivered to Buyer' }
                    ].map((m) => (
                      <button
                        key={m.status}
                        className={trip.current_status === m.status ? 'btn-primary' : 'btn-secondary'}
                        style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                        onClick={() => handleUpdateStatus(trip.order_id, m.status)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

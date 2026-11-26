"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { RESALE_INVENTORY, ResaleListing } from '@/data/resaleInventory';
import { SITE_CONFIG } from '@/config/site';

export default function ResaleInventoryBoard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const filteredListings = useMemo(() => {
    let result = RESALE_INVENTORY;

    if (selectedCategory !== 'all') {
      result = result.filter(item => item.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(item => 
        item.cluster.toLowerCase().includes(q) ||
        item.bhk.toLowerCase().includes(q) ||
        item.carpetArea.toLowerCase().includes(q) ||
        item.floor.toLowerCase().includes(q) ||
        item.facing.toLowerCase().includes(q) ||
        item.price.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    }

    return result;
  }, [selectedCategory, searchQuery]);

  return (
    <section 
      id="verified-resale-inventory"
      style={{ padding: '80px 0', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' }}
      aria-label="Verified Resale & Ready Possession Inventory Board"
    >
      <div className="container">
        
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '860px', margin: '0 auto 40px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#705315' }}>
            Live Available Units · Verified Property Desk
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', color: '#0f172a', fontWeight: '800', marginTop: '8px', marginBottom: '14px' }}>
            Verified Resale & Ready Flats in Nanded City Pune
          </h2>
          <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.6' }}>
            Browse physical resale inventory in fully mature, inhabited societies. All units carry verified Index II titles, zero dues Society NOCs, Full Occupancy Certificates (OC), and direct bank home loan approvals.
          </p>
        </div>

        {/* Control Bar: Categories, Search & View Switcher */}
        <div 
          style={{ 
            backgroundColor: '#f8fafc', 
            borderRadius: '16px', 
            border: '1px solid #e2e8f0', 
            padding: '20px 24px', 
            marginBottom: '32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {/* Top row: Search input & View Mode */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: '1 1 300px', position: 'relative' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by society (e.g. Asawari, Sargam, 2 BHK, East-Facing, ₹75L)..."
                style={{
                  width: '100%',
                  padding: '12px 18px',
                  paddingLeft: '42px',
                  fontSize: '0.9rem',
                  borderRadius: '100px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  outline: 'none',
                  color: '#0f172a'
                }}
              />
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', color: '#94a3b8' }}>
                🔍
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#64748b' }}>View:</span>
              <button
                onClick={() => setViewMode('cards')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '100px',
                  border: viewMode === 'cards' ? '1px solid #0f172a' : '1px solid #cbd5e1',
                  backgroundColor: viewMode === 'cards' ? '#0f172a' : '#fff',
                  color: viewMode === 'cards' ? '#fff' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                Cards View
              </button>
              <button
                onClick={() => setViewMode('table')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '100px',
                  border: viewMode === 'table' ? '1px solid #0f172a' : '1px solid #cbd5e1',
                  backgroundColor: viewMode === 'table' ? '#0f172a' : '#fff',
                  color: viewMode === 'table' ? '#fff' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                Table Matrix
              </button>
            </div>
          </div>

          {/* Bottom row: Category filter pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#64748b', marginRight: '4px' }}>Filter:</span>
            {[
              { id: 'all', label: `All Verified Units (${RESALE_INVENTORY.length})` },
              { id: '2bhk', label: '2 & 2.5 BHK Flats (6)' },
              { id: '3bhk', label: '3 BHK High-Rise (3)' },
              { id: '1bhk', label: '1 BHK Compact (2)' },
              { id: 'plots', label: 'NA Bungalow Plots (2)' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '100px',
                  border: selectedCategory === tab.id ? '1px solid var(--accent-gold)' : '1px solid #e2e8f0',
                  backgroundColor: selectedCategory === tab.id ? '#ecfdf5' : '#ffffff',
                  color: selectedCategory === tab.id ? 'var(--primary-green)' : '#475569',
                  fontWeight: '700',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* VIEW MODE 1: CARDS */}
        {viewMode === 'cards' && (
          <div 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
              gap: '24px' 
            }}
          >
            {filteredListings.map(item => {
              const waMessage = `Hi PropSmart Realty, I am interested in verified resale unit ${item.id} in ${item.cluster} (${item.bhk} - ${item.price}). Please share title documents and schedule inspection.`;
              const waUrl = `https://wa.me/917744009295?text=${encodeURIComponent(waMessage)}`;

              return (
                <article
                  key={item.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    border: '1.5px solid #e2e8f0',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
                    transition: 'all 0.2s ease'
                  }}
                  className="resale-card"
                >
                  <div>
                    {/* Header: ID & OC badge */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '4px' }}>
                        ID: {item.id}
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#047857', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', padding: '3px 10px', borderRadius: '100px' }}>
                        {item.ocStatus}
                      </span>
                    </div>

                    {/* Cluster Name & BHK */}
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: '0 0 4px' }}>
                      <Link href={`/cluster/${item.clusterSlug}/`} style={{ color: '#0f172a', textDecoration: 'none' }}>
                        {item.cluster} — {item.bhk}
                      </Link>
                    </h3>

                    {/* Carpet & Floor info */}
                    <div style={{ fontSize: '0.88rem', color: '#334155', fontWeight: '600', marginBottom: '8px' }}>
                      📐 {item.carpetArea} · 🏢 {item.floor}
                    </div>

                    {/* Specifications grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.78rem', color: '#64748b', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px', marginBottom: '12px' }}>
                      <div><strong>Facing:</strong> {item.facing}</div>
                      <div><strong>Furnishing:</strong> {item.furnishing}</div>
                      <div><strong>Parking:</strong> {item.parking}</div>
                      <div><strong>Maintenance:</strong> {item.maintenancePerMonth}</div>
                    </div>

                    {/* Key Highlights */}
                    <ul style={{ paddingLeft: '16px', margin: '0 0 12px', fontSize: '0.8rem', color: '#475569', lineHeight: '1.5' }}>
                      {item.keyHighlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>

                    {/* Compliance & Loan Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '0.74rem' }}>
                      <span style={{ color: '#0f766e', backgroundColor: '#f0fdfa', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                        ✅ Society NOC Ready
                      </span>
                      <span style={{ color: '#4338ca', backgroundColor: '#eef2ff', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                        🏦 Loans: {item.bankLoanEligibility.slice(0, 3).join(', ')}
                      </span>
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div style={{ paddingTop: '16px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Asking Price (All Inclusive*)</span>
                      <strong style={{ fontSize: '1.25rem', color: 'var(--primary-green)', fontWeight: '800' }}>{item.price}</strong>
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '10px 18px',
                        borderRadius: '100px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.15)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span>Inquire Unit</span>
                      <span>→</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* VIEW MODE 2: TABLE MATRIX */}
        {viewMode === 'table' && (
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflowX: 'auto', boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#0f172a', color: '#fff', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  <th style={{ padding: '16px 20px' }}>Listing ID</th>
                  <th style={{ padding: '16px 20px' }}>Society / Project</th>
                  <th style={{ padding: '16px 20px' }}>BHK</th>
                  <th style={{ padding: '16px 20px' }}>Carpet Area</th>
                  <th style={{ padding: '16px 20px' }}>Floor & Facing</th>
                  <th style={{ padding: '16px 20px' }}>Asking Price</th>
                  <th style={{ padding: '16px 20px' }}>Legal / NOC</th>
                  <th style={{ padding: '16px 20px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody style={{ color: '#334155' }}>
                {filteredListings.map((item, idx) => {
                  const waMessage = `Hi PropSmart Realty, I am interested in verified resale unit ${item.id} in ${item.cluster} (${item.bhk} - ${item.price}). Please share title documents and schedule inspection.`;
                  const waUrl = `https://wa.me/917744009295?text=${encodeURIComponent(waMessage)}`;

                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? '#fff' : '#f8fafc' }}>
                      <td style={{ padding: '14px 20px', fontWeight: '700', color: '#64748b' }}>{item.id}</td>
                      <td style={{ padding: '14px 20px', fontWeight: '700', color: '#0f172a' }}>
                        <Link href={`/cluster/${item.clusterSlug}/`} style={{ color: '#0f172a', textDecoration: 'none' }}>
                          {item.cluster}
                        </Link>
                      </td>
                      <td style={{ padding: '14px 20px', fontWeight: '600' }}>{item.bhk}</td>
                      <td style={{ padding: '14px 20px' }}>{item.carpetArea}</td>
                      <td style={{ padding: '14px 20px', fontSize: '0.82rem', color: '#64748b' }}>
                        {item.floor} ({item.facing.split(' ')[0]})
                      </td>
                      <td style={{ padding: '14px 20px', fontWeight: '800', color: 'var(--primary-green)' }}>{item.price}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{ fontSize: '0.72rem', color: '#047857', backgroundColor: '#ecfdf5', padding: '2px 8px', borderRadius: '100px', fontWeight: '700' }}>
                          Verified OC
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '6px 14px',
                            borderRadius: '100px',
                            backgroundColor: '#0f172a',
                            color: '#fff',
                            fontSize: '0.78rem',
                            fontWeight: '700',
                            textDecoration: 'none',
                            display: 'inline-block'
                          }}
                        >
                          Inquire →
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredListings.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#f8fafc', borderRadius: '16px' }}>
            <p style={{ fontSize: '1.05rem', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
              No resale listings matched your search: &ldquo;{searchQuery}&rdquo;
            </p>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '16px' }}>
              We regularly onboard fresh resale inventory across Asawari, Sargam, Pancham, Bageshree, and Lalit.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              style={{
                padding: '10px 22px',
                borderRadius: '100px',
                backgroundColor: '#0f172a',
                color: '#fff',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Advisory Callout */}
        <div 
          style={{ 
            marginTop: '40px', 
            padding: '24px 32px', 
            borderRadius: '16px', 
            backgroundColor: '#f8fafc', 
            border: '1px solid #e2e8f0', 
            display: 'flex', 
            flexWrap: 'wrap', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            gap: '16px' 
          }}
        >
          <div>
            <strong style={{ color: '#0f172a', fontSize: '0.98rem' }}>Have a property in Nanded City to Sell or Rent Out?</strong>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              List with PropSmart Realty (Authorised Marketing Partner: MahaRERA A031262401295) for verified buyer matching, legal drafting, and zero-hassle society NOC clearance.
            </p>
          </div>
          <Link
            href="/contact/"
            style={{
              padding: '12px 24px',
              borderRadius: '100px',
              backgroundColor: 'var(--accent-gold)',
              color: '#000',
              fontWeight: '800',
              fontSize: '0.85rem',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(212, 175, 55, 0.25)'
            }}
          >
            List Your Flat for Sale →
          </Link>
        </div>

      </div>
    </section>
  );
}

import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api';

const BADGE_COLORS = {
    EXAM: '#dc2626',
    HOLIDAY: '#059669',
    SEMINAR: '#2563eb',
    DEADLINE: '#d97706',
    WORKSHOP: '#7c3aed'
};

export default function App() {
    const [events, setEvents] = useState([]);
    const [department, setDepartment] = useState('ALL');
    const [category, setCategory] = useState('ALL');
    const [search, setSearch] = useState('');

    const fetchEvents = async () => {
        const params = new URLSearchParams({ department, category, search });
        const res = await fetch(`${API_URL}/events?${params}`);
        const data = await res.json();
        setEvents(data.events || []);
    };

    useEffect(() => {
        fetchEvents();
    }, [department, category, search]);

    return (
        <div style={{ maxWidth: '900px', margin: '30px auto', fontFamily: 'system-ui, sans-serif', padding: '0 16px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Academic Calendar Portal</h1>
                    <p style={{ color: '#555', margin: '4px 0 0' }}>Semester Schedule, Exam Dates & Deadlines</p>
                </div>
                <a
                    href={`${API_URL}/events/export/ics`}
                    style={{
                        background: '#111827', color: '#fff', padding: '10px 16px',
                        borderRadius: '6px', textDecoration: 'none', fontWeight: 500
                    }}
                >
                    Export .ICS Calendar
                </a>
            </header>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                    type="text"
                    placeholder="Search events..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
                />
                <select value={department} onChange={(e) => setDepartment(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px' }}>
                    <option value="ALL">All Departments</option>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                </select>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px' }}>
                    <option value="ALL">All Categories</option>
                    <option value="EXAM">Exams</option>
                    <option value="HOLIDAY">Holidays</option>
                    <option value="DEADLINE">Deadlines</option>
                    <option value="SEMINAR">Seminars</option>
                </select>
            </div>

            {events.length === 0 ? (
                <p style={{ color: '#666' }}>No academic events found for the selected filter.</p>
            ) : (
                events.map((ev) => (
                    <div
                        key={ev.event_id}
                        style={{
                            borderLeft: `5px solid ${BADGE_COLORS[ev.category] || '#333'}`,
                            background: '#f9fafb', padding: '14px 18px', borderRadius: '6px',
                            marginBottom: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ fontSize: '1.1rem' }}>{ev.title}</strong>
                            <span style={{
                                background: BADGE_COLORS[ev.category] || '#333', color: '#fff',
                                fontSize: '0.75rem', padding: '3px 8px', borderRadius: '12px', fontWeight: 600
                            }}>
                                {ev.category} • {ev.department}
                            </span>
                        </div>
                        <p style={{ margin: '6px 0', color: '#4b5563' }}>{ev.description}</p>
                        <small style={{ color: '#6b7280' }}>
                            {ev.start_date.slice(0, 10)} to {ev.end_date.slice(0, 10)}
                        </small>
                    </div>
                ))
            )}
        </div>
    );
}


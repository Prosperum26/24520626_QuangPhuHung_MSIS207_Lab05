import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App shell', () => {
  it('renders the top-level heading', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('/ex0 shows the evidence dashboard', () => {
    render(<MemoryRouter initialEntries={['/ex0']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 2, name: 'Kho bằng chứng handcam' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Lọc theo người chơi' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('button', { name: /Chuyển sang nền/ })).toBeInTheDocument();
  });
});

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppProvider } from './AppProvider.jsx';
import EvidenceGrid from './EvidenceGrid.jsx';
import EvidenceCard from './EvidenceCard.jsx';
import FilterBar from './FilterBar.jsx';

function setup() {
  render(
    <AppProvider>
      <FilterBar />
      <EvidenceGrid />
    </AppProvider>,
  );
}

const cardTitles = () => screen.getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);

describe('EvidenceGrid', () => {
  it('shows the first 6 clips and the page count', () => {
    setup();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(cardTitles()[0]).toContain('M416 Erangel');
    expect(screen.getByText('Trang 1 / 4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  });

  it('moves to the next page and back', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(screen.getByText('Trang 2 / 4')).toBeInTheDocument();
    expect(cardTitles()[0]).toContain('SLR semi-auto');
    await userEvent.click(screen.getByRole('button', { name: 'Trang trước' }));
    expect(screen.getByText('Trang 1 / 4')).toBeInTheDocument();
  });

  it('last page shows the remainder and disables next', async () => {
    setup();
    const next = screen.getByRole('button', { name: 'Trang sau' });
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    expect(screen.getByText('Trang 4 / 4')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(next).toBeDisabled();
  });
});

describe('FilterBar', () => {
  it('filters by player and resets to page 1', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    await userEvent.click(screen.getByRole('button', { name: 'Himass' }));
    expect(screen.getByText('Trang 1 / 2')).toBeInTheDocument();
    for (const card of screen.getAllByRole('article')) {
      expect(within(card).getByText('Himass')).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Himass' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('"Tất cả" clears the filter', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'TanVuu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Tất cả' }));
    expect(screen.getByText('Trang 1 / 4')).toBeInTheDocument();
  });
});

describe('EvidenceCard', () => {
  const clip = { _id: 'x', title: 'Test clip', tag: 'TanVuu', fps: 54.8, verticalRecoilDeg: 8.9 };

  it('shows fps, recoil and a desync status below 55 fps', () => {
    render(<EvidenceCard clip={clip} />);
    expect(screen.getByText('54.8 fps')).toBeInTheDocument();
    expect(screen.getByText('8.9°')).toBeInTheDocument();
    expect(screen.getByText('Lệch đồng bộ')).toBeInTheDocument();
  });

  it('labels 59.4+ fps as stable and 55–59.3 as unstable', () => {
    const { rerender } = render(<EvidenceCard clip={{ ...clip, fps: 59.4 }} />);
    expect(screen.getByText('Ổn định')).toBeInTheDocument();
    rerender(<EvidenceCard clip={{ ...clip, fps: 57 }} />);
    expect(screen.getByText('Dao động')).toBeInTheDocument();
  });
});

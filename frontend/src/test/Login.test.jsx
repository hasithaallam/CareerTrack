
import React from 'react';
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Login Component', () => {
  const mockLogin = vi.fn();

  const renderLogin = () => {
    return render(
      <React.Fragment>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/applications"
              element={<h1>Applications Page</h1>}
            />
          </Routes>
        </MemoryRouter>
      </React.Fragment>
    );
  };

  beforeEach(() => {
    mockLogin.mockReset();

    useAuth.mockReturnValue({
      login: mockLogin,
    });
  });

  test('should display login form', () => {
    renderLogin();

    expect(
      screen.getByRole('heading', { name: 'Welcome Back' })
    ).toBeTruthy();

    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();

    expect(
      screen.getByRole('button', { name: 'Login' })
    ).toBeTruthy();

    expect(screen.getByText('Register')).toBeTruthy();
  });

  test('should navigate after successful login', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Applications Page',
      })
    ).toBeTruthy();
  });

  test('should display error when login fails', async () => {
    mockLogin.mockRejectedValueOnce({
      response: {
        data: {
          error: 'Invalid email or password',
        },
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrongpassword' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    const alert = await screen.findByRole('alert');

    expect(alert.textContent).toContain('Invalid email or password');
  });
});

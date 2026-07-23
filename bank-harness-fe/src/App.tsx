import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AccountsPage } from './pages/AccountsPage';
import { AccountDetailPage } from './pages/AccountDetailPage';
import { CreateAccountPage } from './pages/CreateAccountPage';
import { DepositPage } from './pages/DepositPage';
import { WithdrawPage } from './pages/WithdrawPage';
import { TransferPage } from './pages/TransferPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <AccountsPage /> },
      { path: 'accounts/new', element: <CreateAccountPage /> },
      { path: 'accounts/:id', element: <AccountDetailPage /> },
      { path: 'deposit', element: <DepositPage /> },
      { path: 'withdraw', element: <WithdrawPage /> },
      { path: 'transfer', element: <TransferPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

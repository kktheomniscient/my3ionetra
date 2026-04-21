import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import './src/i18n';
import { colors } from './src/theme';

import Home from './src/screens/Home';
import RoleSelect from './src/screens/RoleSelect';
import AuthForm from './src/screens/AuthForm';
import OwnerDashboard from './src/screens/OwnerDashboard';
import TransactionHistory from './src/screens/TransactionHistory';
import OwnerProfile from './src/screens/OwnerProfile';
import CustomerDashboard from './src/screens/CustomerDashboard';
import SetupGuide from './src/screens/SetupGuide';

function MainRouter() {
  const { t } = useTranslation();
  const [rootState, setRootState]   = useState('HOME');
  const [user, setUser]             = useState(null);
  const [authMode, setAuthMode]     = useState('login');
  const [authRole, setAuthRole]     = useState('customer');
  const [partnerView, setPartnerView] = useState('DASHBOARD');
  const [returnState, setReturnState] = useState('HOME');

  const handleLoginSuccess = (userData) => {
    const userRole = userData.user_metadata?.role || userData.role || authRole;
    if (userRole === 'partner') {
      setUser({ ...userData, role: 'partner' });
      setReturnState('PARTNER_APP');
      setRootState('GUIDE');
      setPartnerView('DASHBOARD');
    } else {
      setUser({ ...userData, role: 'customer' });
      setReturnState('CUSTOMER_APP');
      setRootState('GUIDE');
    }
  };

  if (rootState === 'HOME') {
    return <Home onNavigate={(mode) => { setAuthMode(mode); setRootState('ROLE_SELECT'); }} />;
  }
  if (rootState === 'ROLE_SELECT') {
    return <RoleSelect onBack={() => setRootState('HOME')} onSelect={(role) => { setAuthRole(role); setRootState('AUTH_FORM'); }} />;
  }
  if (rootState === 'AUTH_FORM') {
    return <AuthForm mode={authMode} role={authRole} onBack={() => setRootState('ROLE_SELECT')} onSubmit={handleLoginSuccess} />;
  }
  if (rootState === 'GUIDE') {
    return <SetupGuide onFinish={() => setRootState(returnState)} />;
  }
  if (rootState === 'CUSTOMER_APP') {
    return (
      <CustomerDashboard
        userId={user?.id}
        onNavigateToGuide={() => setRootState('GUIDE')}
        onLogout={() => { setUser(null); setRootState('HOME'); }}
      />
    );
  }
  if (rootState === 'PARTNER_APP') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        {partnerView === 'DASHBOARD' ? (
          <OwnerDashboard
            userId={user?.id}
            onNavigateToTransactions={() => setPartnerView('TRANSACTIONS')}
            onNavigateToGuide={() => setRootState('GUIDE')}
            onLogout={() => { setUser(null); setRootState('HOME'); }}
          />
        ) : partnerView === 'PROFILE' ? (
          <OwnerProfile userId={user?.id} onBack={() => setPartnerView('DASHBOARD')} />
        ) : (
          <TransactionHistory onBack={() => setPartnerView('DASHBOARD')} />
        )}
      </View>
    );
  }

  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainRouter />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});

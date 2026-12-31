import type { AdminProfile } from '../../profile'
import { useResponsive } from './useResponsive'
import { useState, useEffect } from 'react';

import { Layout, theme } from 'antd';
import PageSidebar from './sidebar';
import PageContent from './contentbar';
import PageBreadcrumb from './breadcrumb';
import Headerbar from './headerbar';

const { Footer } = Layout;

const PageLayout = ({ profile }: { profile: AdminProfile }) => {
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const { isMobile, isTablet } = useResponsive()
  const [collapsed, setCollapsed] = useState(isMobile);
  const headerHeight = 64

  // Auto collapse on mobile
  useEffect(() => {
    if (isMobile) {
      setCollapsed(true)
    }
  }, [isMobile])

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Headerbar
        profile={profile}
        isMobile={isMobile}
        isTablet={isTablet}
        colorBgContainer={colorBgContainer}
        collapsed={collapsed}
        onCollapse={setCollapsed}
      />
      <Layout style={{ marginTop: headerHeight }}>
        <PageSidebar
          isMobile={isMobile}
          height={`calc(100vh - ${headerHeight}px)`}
          collapsed={collapsed}
          onCollapse={setCollapsed}
        />
        <Layout style={{
          marginLeft: isMobile ? 0 : (collapsed ? 80 : 200),
          transition: 'margin-left 0.2s',
          minHeight: `calc(100vh - ${headerHeight}px)`,
        }}>
          <PageBreadcrumb />
          <PageContent isMobile={isMobile} isTablet={isTablet} />
          {profile.footer != null && (
            <Footer style={{ textAlign: 'center', padding: '16px' }}>{profile.footer}</Footer>
          )}
        </Layout>
      </Layout>
    </Layout>
  );
};

export default PageLayout;

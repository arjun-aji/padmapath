import { Platform, useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isMobile = width < 768;

  return {
    width,
    height,
    isWeb,
    isDesktop,
    isTablet,
    isMobile,
    showDesktopSidebar: isWeb && isDesktop,
    contentMaxWidth: isDesktop ? 1240 : 760,
  };
}

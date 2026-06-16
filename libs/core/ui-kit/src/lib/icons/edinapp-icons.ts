import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBell,
  lucideCheck,
  lucideChevronDown,
  lucideChevronRight,
  lucideEdit,
  lucideHome,
  lucideLogOut,
  lucideMenu,
  lucidePlus,
  lucideRefreshCw,
  lucideSearch,
  lucideSettings,
  lucideTrash2,
  lucideUser,
  lucideX,
} from '@ng-icons/lucide';

export function provideEdInappIcons(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideIcons({
      lucideBell,
      lucideCheck,
      lucideChevronDown,
      lucideChevronRight,
      lucideEdit,
      lucideHome,
      lucideLogOut,
      lucideMenu,
      lucidePlus,
      lucideRefreshCw,
      lucideSearch,
      lucideSettings,
      lucideTrash2,
      lucideUser,
      lucideX,
    }),
  ]);
}

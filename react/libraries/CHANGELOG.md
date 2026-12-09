# Changelog

## [2.0.0-dev-18] [09-Dec-2026]
- DIGIT 3.0 support, switched on by `DIGIT_PLATFORM_VERSION: "3.0"` in globalConfigs (`Digit.Utils.isDigit3()`). Without it nothing changes.
- MDMS: every read (`MdmsService.init`, `call`, `getDataByCriteria`, `getMultipleTypes*`, `useCustomMDMS` in both modes) becomes one `GET /mdms-v2/v2?schemaCode=module.master` per master, in pages of 100 records and with `isActive=true`. Answers keep the `MdmsRes[module][master]` shape. A JSONPath filter that is a plain equality goes as a query parameter; `==`/`!=` joined by `&&` or `||` is applied in the browser; anything else throws.
- Access control: `AccessControlService.getAccessControl` builds its answer from the `ACCESSCONTROL-ROLEACTIONS.roleactions` and `ACCESSCONTROL-ACTIONS-TEST.actions-test` masters.
- User: `UserService.userSearch` answers with the logged-in user from the login token.
- Localization: `GET /localization/v3/messages?module=&locale=`, one call per module.
- Filestore: `POST /filestore/v3/files/upload` and `GET /filestore/v3/files/download-urls`.
- `Request`: no `_` timestamp parameter on a DIGIT 3.0 `GET`; new option `setTenantParam` (default true).
- `useCustomAPIHook`: the query parameters are part of the cache key, so two `GET`s to one url with different parameters no longer share an answer.
- `Request` on DIGIT 3.0 answers these 2.9 routes with the 3.0 request and the 2.9 answer shape, so modules that write the route into the call need no change (`services/atoms/Utils/digit3Routes.js`): MDMS `v1/_search`, `v2/_search`, `v2/_create/{schemaCode}`, `v2/_update/{schemaCode}`, `schema/v1/_search`, `schema/v1/_create`; localization `messages/v1/_search` and `_upsert`.

## [2.0.0-dev-02] [08-Dec-2025]
- Migrated localization caching from localStorage to IndexedDB

## [2.0.0-dev-01] [29-Aug-2025]
- Merged with latest react 17 master changes

## [2.0.0-rc19-01] [26-Aug-2025]
- Major webpack optimization for production-ready library builds
- Enhanced Babel configuration with modern JSX transform and smart polyfills
- Added advanced tree-shaking with sideEffects: false and module concatenation
- Implemented performance budgets (250KB limit) and bundle size monitoring
- Added comprehensive externals for Redux ecosystem to prevent duplicates
- Enabled build caching for 20-30% faster rebuild times
- Console removal in production builds (preserving error/warn)
- Added bundle analysis command: yarn build:analyze
- Added CSS/SCSS support with proper asset handling


## [1.9.0] [28-October-2025]

### 🚀 Enhanced Libraries & Core Utilities

#### 📚 Advanced Hooks & Services:
- **Enhanced Multi-Tenant Support**: 
  - Updated useCustomMDMS hook with improved multi-tenant capabilities
  - Enhanced tenant context management and switching
  - Better integration with Core v1.9.0 multi-tenant architecture
- **Improved API Hooks**: 
  - Enhanced useCustomAPIHook with better error handling and retry logic
  - Updated useCustomAPIMutationHook with improved request management
  - Better header and method handling in API requests
- **Enhanced Data Management**: 
  - Improved useMDMS hook with MDMS v2 API support
  - Better caching strategies for improved performance
  - Enhanced data fetching and state management

#### 🛠️ Utility Enhancements:
- **PDF Generation**: Enhanced PDF download logic with better formatting
- **Field Utilities**: Improved field ID generation and validation utilities
- **Localization**: Enhanced localization cache management and cleanup
- **Configuration**: Better configuration utilities and merge strategies
- **Browser Utils**: Enhanced browser detection and compatibility utilities

#### 🔧 Service Layer Improvements:
- **API Service Abstractions**: Enhanced service layer patterns
- **Error Handling**: Improved centralized error handling and logging
- **Authentication**: Better authentication and authorization utilities
- **File Services**: Enhanced file upload and management capabilities

#### 🎯 Performance Optimizations:
- **Bundle Optimization**: Reduced bundle size through better tree-shaking
- **Memory Management**: Improved memory usage and cleanup
- **Caching Strategies**: Enhanced data caching and invalidation
- **Lazy Loading**: Better lazy loading patterns for improved performance

### Technical Improvements:
- **Module Architecture**: Enhanced library structure and organization
- **TypeScript Support**: Better TypeScript definitions and support
- **Testing**: Improved test coverage and utilities
- **Documentation**: Enhanced inline documentation and examples

### Multi-Tenant & Integration Features:
- **Advanced Multi-Tenant Support**: 
  - Compatible with Core v1.9.0 multi-tenant architecture
  - Enhanced tenant-specific configuration handling
  - Better data isolation and security patterns
- **Cross-Module Integration**: 
  - Enhanced integration patterns between modules
  - Better shared state management
  - Improved communication patterns

### Bug Fixes:
- Fixed module stability and performance issues
- Resolved MDMS v2 API integration problems
- Fixed localization and caching issues
- Improved error handling across all utilities
- Enhanced browser compatibility and performance

### Global Config Integration:
- **Full Global Config Support**: Enhanced support for all global configuration flags
- **Dynamic Configuration**: Better dynamic configuration loading and management
- **Environment Handling**: Improved environment-specific configuration
- **Feature Flags**: Enhanced feature flag support and management


## [1.9.0-rc2]  [27-Oct-2025]
- Test Build for release after master merge

## [1.9.0-rc1]  [27-Oct-2025]
- Test Build for release

## [1.8.17-rc19.01] [27-Jun-2025]
- libraries(1.8.17) from develop Upgraded to react19
- webpack for build
- npm packages upgraded and syntax changed to make them react19 compatible
- react, react-dom, react-router-dom and @tanstack/react-query are in peer dependencies now to avoid version conflict

## [1.8.23] [8-sept-2025]
- New PDF download logic added

## [1.8.19]  [5-Aug-2025]
- Updated field util to generate field id

## [1.8.18]  [21-Jul-2025]
- Checking with ui-components as dependency 

## [1.8.17]  [26-Jun-2025]
- Checking useCustomAPIHook with the new version 

## [1.8.16]  [20-Jun-2025]
- Checking the new version due to corrupted local


## [1.8.15]  [16-Jun-2025]
- provided download of alll data per schema & enable based on flag
- provided download of alll data per schema 'ENABLE_MDMS_BULK_DOWNLOAD'

## [1.8.14]  [10-Jun-2025]
- integrated with updated version

## [1.8.13]  [25-Apr-2025]
- Updated Custom mutation hook and usecutsomAPI hook to handle header and method in request.

## [1.8.11]  [11-Mar-2025]
- Added new function to remove localisation cache

## [1.8.10]  [21-Feb-2025]
- Publishing a new version for more stability & as part of Components Release

## [1.8.9]  [1-Feb-2025]
- FEATURE/HCMPRE-1425 : Added the workbench module patches and Updated localisation search screen, and core module #2181
- Upgraded with new Components in core, workbench screens

## [1.8.8]  [21-Jan-2025]
- Removed support for any new context path to have employee linked in the url.To use this,the new context path should be linked with employee. 

## [1.8.5]  [26-Nov-2024]
- added new field util to generate field id

## [1.8.4] [19-Nov-2024]
- Fixed the module stablity & new components integrated, sandbox enabled 

## [1.8.3]
- 

## [1.8.2-beta.7]
- Added select function support for mdms-v2 in useCustomMDMS hook

## [1.8.2-beta.1]
- Formatted changelog file.

## [1.8.1-beta.4]
- Enhanced to load screen even if mdms is failing

## [1.8.1-beta.3]
- other fixes.

## [1.8.1-beta.2]
- Enhanced `useCustomMdms` hook to support version 2 of MDMS API calls.

## [1.8.1-beta.1]
- Added the README file.

## [1.5.23]
- Base version.

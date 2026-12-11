import 'dart:ui';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

/// The blur behind popups and overlay loaders.
///
/// On the web the blur is left out: there a BackdropFilter is redrawn on
/// every frame while anything on screen animates (loaders, download
/// animations), and each open popup adds another one, which stalls the page
/// on phones (it froze whenever one popup replaced another). The popup keeps
/// its overlay colour; native apps keep the blur.
class PopupBackdrop extends StatelessWidget {
  final Widget child;

  const PopupBackdrop({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    if (kIsWeb) return RepaintBoundary(child: child);
    return BackdropFilter(
      filter: ImageFilter.blur(sigmaX: 2.0, sigmaY: 2.0),
      child: child,
    );
  }
}

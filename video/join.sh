#!/bin/bash
# Une los trozos y comprueba el hash
cd "$(dirname "$0")"
cat How_Many_Countries_Fit_Inside_Each_Ocean.mp4.part_* > How_Many_Countries_Fit_Inside_Each_Ocean.mp4
sha256sum -c SHA256SUMS

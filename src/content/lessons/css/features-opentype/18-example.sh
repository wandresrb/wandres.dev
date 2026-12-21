python3 -m fontTools.ttx -t GSUB -o - fuente.woff2 | grep -o 'FeatureTag value="[a-z0-9]*"' | sort -u

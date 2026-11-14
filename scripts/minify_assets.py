import re

def minify_css(input_paths, output_path):
    combined = ""
    for p in input_paths:
        with open(p, 'r', encoding='utf-8') as f:
            combined += f.read() + "\n"

    # Strip comments
    minified = re.sub(r'/\*.*?\*/', '', combined, flags=re.DOTALL)
    # Strip whitespace
    minified = re.sub(r'\s+', ' ', minified)
    minified = re.sub(r'\s*([\{\}:;,])\s*', r'\1', minified)
    minified = minified.replace(';}', '}')

    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(minified.strip())

    print(f"Minified {len(input_paths)} CSS files into {output_path} ({len(minified)} bytes)")

if __name__ == '__main__':
    minify_css(['assets/css/main.css', 'assets/css/tailwind.css'], 'assets/css/main.min.css')

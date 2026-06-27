(function () {
    var specUrl = window.location.origin + '/api/v1/docs-json';
    var interval = setInterval(function () {
        var info = document.querySelector('.swagger-ui .info');
        if (info && !document.getElementById('json-spec-link')) {
            var wrapper = document.createElement('div');
            wrapper.style.marginTop = '14px';

            var link = document.createElement('a');
            link.id = 'json-spec-link';
            link.href = specUrl;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = '\uD83D\uDCC4 JSON Spec: ' + specUrl;
            link.style.cssText = [
                'display:inline-block',
                'padding:8px 16px',
                'background:#e8f4fd',
                'border:1px solid #b3d9f5',
                'border-radius:6px',
                'font-size:14px',
                'color:#1565c0',
                'text-decoration:none',
                'font-weight:500',
            ].join(';');

            link.addEventListener('mouseover', function () { this.style.background = '#d0eaf8'; });
            link.addEventListener('mouseout', function () { this.style.background = '#e8f4fd'; });

            wrapper.appendChild(link);
            info.appendChild(wrapper);
            clearInterval(interval);
        }
    }, 300);
})();
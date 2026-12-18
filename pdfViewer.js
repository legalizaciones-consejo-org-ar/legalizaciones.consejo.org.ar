/**
 * JavaScript code in this page
 *
 * Utilitiario para         Mostrar Visualizador   PDF usando la librerias:  pdf.js ,  pdf.worker.js
 * 
 */
var pdf;
var currentPage = 1;
var numPages;
var scale = 0.8; // Tamaño del visualizador por default a mostrar
var outputScale = window.devicePixelRatio || 1;
var context;
var canvasIdGlobal;
var containerIdGlobal;
// Botones pasar paginas 
var prevButton, nextButton;

async function mostrarPDFCompleto(contenidoEnBytes, canvasId, containerId, size) {

    // Seteo los ID conenedores del pdf
    canvasIdGlobal = canvasId;
    containerIdGlobal = containerId;
    
    limpiarCanvas(canvasId);
    
    // Si el tamaño a mostrar es un numero valido , setear ese tamaño
    if(size !== undefined && !isNaN(size) &&  size > 0){
        scale = size;
    }

    console.log("Tamaño del visualizador : " + scale);

    var pdfData = atob(contenidoEnBytes);
    var loadingTask = pdfjsLib.getDocument({ data: pdfData });

    // Crear un nuevo canvas y agregarlo al  contenedor
    crearCanvas(canvasId, containerId);

    // Cargar el contenido del PDF y configurar eventos
    pdf = await loadingTask.promise;
    numPages = pdf.numPages;

    // Verificar si el elemento <br> ya existe y eliminarlo si es necesario
    var existingBr = document.getElementById('page-break');
    if (existingBr) {
        existingBr.remove();
    }

    // Renderizar la primera página
    await renderPage(1, canvasId, containerId);

    // Elimina botones Pagina Previa , Pagina Siguiente
    eliminarBotonesPrevNext();

    // Llamar a la función para crear los botones
    crearBotones(containerId);

}

async function renderPage(pageNum, canvasId, containerId) {
    if (pageNum < 1 || pageNum > numPages) {
        return;
    }

    var page = await pdf.getPage(pageNum);
    var viewport = page.getViewport({ scale });

    // Log the width of the current page
    console.log('Width of page', pageNum, ':', viewport.width);

    configurarCanvas(canvasId, viewport, containerId);

    var transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

    var renderContext = {
        canvasContext: context,
        transform,
        viewport,
    };

    await page.render(renderContext).promise;
    currentPage = pageNum;

    // Log the width of the viewer after rendering the page
    console.log('Viewer width after rendering page', pageNum, ':', Math.floor(viewport.width * outputScale));

    // Obtener el ancho del canvas con ID canvasId
    var canvasWidth = document.getElementById(canvasId).width;

    // Log del ancho del canvas
    console.log('Ancho del canvas', canvasId, ':', canvasWidth);

    // Obtener el ancho del contenedor
    var containerWidth = document.getElementById(containerId).clientWidth;

    // Log del ancho del contenedor
    console.log('Ancho del contenedor', containerWidth);

    // Ajustar el ancho del canvas si se desborda del contenedor
    if (canvasWidth > containerWidth && currentPage > 1) {
        //document.getElementById(canvasId).width = containerWidth;
        //document.getElementById(canvasId).style.width = containerWidth + 'px';
        $("#pdfViewerCanvas").css("width", containerWidth + 'px');

        // Log de ajuste del ancho del canvas
        console.log('Ajustando el ancho del', canvasId, 'para que quepa en el contenedor.');
        console.log('Nuevo ancho del', canvasId, ':', canvasWidth);
    }

    // mostrar Visor PDF
    document.getElementById(containerId).style.display = 'inline-block';
}


async function configurarCanvas(canvasId, viewport,containerId) {
    var canvas = document.getElementById(canvasId);

    // Establecer el ancho del canvas al ancho disponible del contenedor
    canvas.width = Math.floor(viewport.width * outputScale);
    canvas.height = Math.floor(viewport.height * outputScale);

    // Establecer el estilo del ancho del canvas al ancho del viewport
    canvas.style.width = Math.floor(viewport.width) + 'px';
    canvas.style.height = Math.floor(viewport.height) + 'px';
}

async function eliminarBotonesPrevNext(){
     // Verificar si los botones de pasar páginas ya existen y eliminarlos si es necesario
     var prevButton = document.getElementById('prev-page');
     var nextButton = document.getElementById('next-page');
 
     if (prevButton) {
         prevButton.remove();
     }
     if (nextButton) {
         nextButton.remove();
     }
 
}

async function crearBotones(containerId) {
    var pdfViewerContainer = document.getElementById(containerId);
      
    // Crear un salto de línea y asignarle un id
    var br = document.createElement('br');
    br.id = 'page-break';
    pdfViewerContainer.appendChild(br);

    // Crear botón "Anterior Pag."
    prevButton = document.createElement('button');
    prevButton.innerText = 'Anterior Pag.';
    prevButton.id = 'prev-page';
    prevButton.className = 'btn btn-primary';
    prevButton.style.marginRight = '8px';
    prevButton.style.marginBottom = '8px';

    // Crear botón "Siguiente Pag."
    nextButton = document.createElement('button');
    nextButton.innerText = 'Siguiente Pag.';
    nextButton.id = 'next-page';
    nextButton.className = 'btn btn-primary';
    nextButton.style.marginLeft = '8px';
    nextButton.style.marginBottom = '8px';

    // Agregar los botones al contenedor del visor PDF
    pdfViewerContainer.appendChild(prevButton);
    pdfViewerContainer.appendChild(nextButton);

    // Agrega este código después de crear los botones en la función crearBotones

    // Establecer eventos de click para los botones
    prevButton.addEventListener('click', function () {
        goToPreviousPage(canvasIdGlobal, containerIdGlobal);
    });

    nextButton.addEventListener('click', function () {
        goToNextPage(canvasIdGlobal, containerIdGlobal);
    });
}
//////////////////////////////////////////////////////////////////////////




async function limpiarCanvas(canvasId) {
    var currentCanvas = document.getElementById(canvasId);
    if (currentCanvas) {
        currentCanvas.remove();
    }
}

async function crearCanvas(canvasId, containerId) {
    limpiarCanvas(canvasId);
    var canvas = document.createElement('canvas');
    canvas.id = canvasId;
    document.getElementById(containerId).appendChild(canvas);
    context = canvas.getContext('2d');
}






async function mostrarVisorPDF(containerId) {
    
}

async function goToPreviousPage(canvasId, containerId) { // Agregar canvasId y containerId como argumentos
    if (currentPage > 1) {
        await renderPage(currentPage - 1, canvasId, containerId); // Pasar canvasId y containerId como argumentos
    }

    // Mostrar el botón "Siguiente Pag." si estás en una página que no es la última
    if (currentPage < numPages) {
        mostrarBotonSiguientePagina();
    }
}

async function goToNextPage(canvasId, containerId) {
    if (currentPage < numPages) {
        await renderPage(currentPage + 1, canvasId, containerId); // Pasar canvasId y containerId como argumentos

        // Log the width of the viewport for the current page
        //console.log('Viewport width for page', currentPage, ':', viewport.width);

        // Log the width of the viewer after moving to the next page
        //console.log('Viewer width after moving to next page:', Math.floor(viewport.width * outputScale));
    }

    // Ocultar el botón "Siguiente Pag." si estás en la última página
    if (currentPage >= numPages) {
        ocultarBotonSiguientePagina();
    }
}

async function mostrarBotonSiguientePagina() {
    var nextButton = document.getElementById('next-page');
    if (nextButton) {
        nextButton.style.display = 'inline-block'  ;
    }
}

async function ocultarBotonSiguientePagina() {
    var nextButton = document.getElementById('next-page')     ;
    if (nextButton) {
        nextButton.style.display = 'none'  ;
    }
}




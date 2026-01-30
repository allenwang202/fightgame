// Helper functions
const Utils = {
    // Check collision between two rectangles
    rectIntersect: (r1, r2) => {
        return !(r2.left > r1.right || 
                 r2.right < r1.left || 
                 r2.top > r1.bottom || 
                 r2.bottom < r1.top);
    },

    // Check collision between circle and rectangle (simplified)
    circleRectIntersect: (cx, cy, radius, rx, ry, rw, rh) => {
        let testX = cx;
        let testY = cy;

        if (cx < rx) testX = rx;
        else if (cx > rx + rw) testX = rx + rw;
        
        if (cy < ry) testY = ry;
        else if (cy > ry + rh) testY = ry + rh;

        const distX = cx - testX;
        const distY = cy - testY;
        const distance = Math.sqrt((distX * distX) + (distY * distY));

        return distance <= radius;
    },

    // Get random integer between min and max (inclusive)
    randomInt: (min, max) => {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Get distance between two points
    distance: (x1, y1, x2, y2) => {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }
};